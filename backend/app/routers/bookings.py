
from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.dependencies import get_current_user
from app.schemas import BookingResponse
from app.services import booking_service


router = APIRouter(
    prefix="/api/bookings",
    tags=["Bookings"]
)


@router.get(
    "/me",
    response_model=list[BookingResponse]
)
def get_my_bookings(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return booking_service.get_my_bookings(
        db,
        user.id
    )


@router.post(
    "/{booking_id}/cancel",
    response_model=BookingResponse
)
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    try:
        return booking_service.cancel_booking(
            db,
            booking_id,
            user.id
        )

    except booking_service.BookingNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    except booking_service.BookingForbiddenError:
        raise HTTPException(
            status_code=403,
            detail="You cannot cancel this booking"
        )

    except booking_service.BookingValidationError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
