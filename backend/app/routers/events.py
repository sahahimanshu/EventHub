
from datetime import datetime
from decimal import Decimal

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    Response
)

from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User

from app.dependencies import (
    get_current_user,
    require_admin
)

from app.schemas import (
    EventCreate,
    EventUpdate,
    EventResponse,
    AddSeatsRequest,
    BookingRequest,
    BookingResponse
)

from app.services import (
    event_service,
    booking_service
)


router = APIRouter(
    prefix="/api/events",
    tags=["Events"]
)


# 1. Create event - Admin only

@router.post(
    "",
    response_model=EventResponse,
    status_code=201
)
def create_event(
    data: EventCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    try:
        return event_service.create_event(
            db,
            data
        )

    except event_service.DuplicateEventCodeError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


# 2. Get all upcoming events

@router.get(
    "",
    response_model=list[EventResponse]
)
def get_upcoming_events(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return event_service.get_upcoming_events(db)


# 3. Search and filter events

@router.get(
    "/search",
    response_model=list[EventResponse]
)
def search_events(
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    min_price: Decimal | None = Query(
        default=None,
        ge=0
    ),
    max_price: Decimal | None = Query(
        default=None,
        ge=0
    ),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    try:
        return event_service.search_events(
            db=db,
            name=name,
            venue=venue,
            category=category,
            start_date=start_date,
            end_date=end_date,
            min_price=min_price,
            max_price=max_price
        )

    except event_service.InvalidFilterError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


# 4. Update event - Admin only


# 4. Update event - Admin only

@router.put(
    "/{event_id}",
    response_model=EventResponse
)
def update_event(
    event_id: int,
    data: EventUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    try:
        return event_service.update_event(
            db,
            event_id,
            data
        )

    except event_service.EventNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    except event_service.DuplicateEventCodeError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except event_service.StaleSeatUpdateError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error)
        )


# 5. Delete event - Admin only

@router.delete(
    "/{event_id}",
    status_code=204
)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    try:
        event_service.delete_event(
            db,
            event_id
        )

        return Response(status_code=204)

    except event_service.EventNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    except event_service.EventHasBookingsError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error)
        )


# 6. Add available seats - Admin only

@router.post(
    "/{event_id}/add-seats",
    response_model=EventResponse
)
def add_seats(
    event_id: int,
    data: AddSeatsRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    try:
        return event_service.add_seats(
            db,
            event_id,
            data.seats
        )

    except event_service.EventNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )


# 7. Book event tickets

@router.post(
    "/{event_id}/book",
    response_model=BookingResponse,
    status_code=201
)
def book_event(
    event_id: int,
    data: BookingRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    try:
        return booking_service.book_tickets(
            db=db,
            event_id=event_id,
            user_id=user.id,
            tickets=data.tickets
        )

    except booking_service.EventNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    except booking_service.BookingValidationError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
