
from datetime import datetime, timezone

from sqlalchemy import update
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models import Event, Booking
from app.schemas import EventCreate, EventUpdate


# Custom exceptions

class EventNotFoundError(Exception):
    pass


class DuplicateEventCodeError(Exception):
    pass


class InvalidFilterError(Exception):
    pass


class EventHasBookingsError(Exception):
    pass


class StaleSeatUpdateError(Exception):
    pass


# UTC datetime helpers

def utc_now():
    return datetime.now(timezone.utc).replace(
        tzinfo=None
    )


def normalize_datetime(value):
    if value.tzinfo is None or value.utcoffset() is None:
        raise InvalidFilterError(
            "Date and time must include timezone"
        )

    return value.astimezone(timezone.utc).replace(
        tzinfo=None
    )


# Get event by ID

def get_event(db: Session, event_id: int):
    event = db.get(Event, event_id)

    if event is None:
        raise EventNotFoundError(
            "Event not found"
        )

    return event


# Create event

def create_event(db: Session, data: EventCreate):
    existing_event = db.query(Event).filter(
        Event.event_code == data.event_code
    ).first()

    if existing_event is not None:
        raise DuplicateEventCodeError(
            "Event code already exists"
        )

    event = Event(**data.model_dump())

    db.add(event)

    try:
        db.commit()

    except IntegrityError as error:
        db.rollback()

        raise DuplicateEventCodeError(
            "Event code already exists"
        ) from error

    db.refresh(event)

    return event


# Get upcoming events

def get_upcoming_events(db: Session):
    return db.query(Event).filter(
        Event.date_time > utc_now()
    ).order_by(
        Event.date_time.asc()
    ).all()


# Update event safely

def update_event(
    db: Session,
    event_id: int,
    data: EventUpdate
):
    get_event(db, event_id)

    existing_event = db.query(Event).filter(
        Event.event_code == data.event_code,
        Event.id != event_id
    ).first()

    if existing_event is not None:
        raise DuplicateEventCodeError(
            "Event code already exists"
        )

    update_data = data.model_dump()

    expected_seats = update_data.pop(
        "seats_available"
    )

    try:
        result = db.execute(
            update(Event)
            .where(
                Event.id == event_id,
                Event.seats_available == expected_seats
            )
            .values(**update_data)
        )

        if result.rowcount == 0:
            db.rollback()

            get_event(db, event_id)

            raise StaleSeatUpdateError(
                "Seat availability has changed. "
                "Refresh the event and try again. "
                "Use the add-seats endpoint to increase seats."
            )

        db.commit()

        return get_event(db, event_id)

    except IntegrityError as error:
        db.rollback()

        raise DuplicateEventCodeError(
            "Event code already exists"
        ) from error

    except Exception:
        db.rollback()
        raise


# Delete event safely

def delete_event(db: Session, event_id: int):
    event = get_event(db, event_id)

    existing_booking = db.query(Booking).filter(
        Booking.event_id == event_id
    ).first()

    if existing_booking is not None:
        raise EventHasBookingsError(
            "Cannot delete an event with booking history"
        )

    try:
        db.delete(event)
        db.commit()

    except IntegrityError as error:
        db.rollback()

        raise EventHasBookingsError(
            "Cannot delete an event with booking history"
        ) from error


# Search and filter upcoming events

def search_events(
    db: Session,
    name=None,
    venue=None,
    category=None,
    start_date=None,
    end_date=None,
    min_price=None,
    max_price=None
):
    query = db.query(Event).filter(
        Event.date_time > utc_now()
    )

    if name:
        query = query.filter(
            Event.name.icontains(
                name,
                autoescape=True
            )
        )

    if venue:
        query = query.filter(
            Event.venue.icontains(
                venue,
                autoescape=True
            )
        )

    if category:
        query = query.filter(
            Event.category.icontains(
                category,
                autoescape=True
            )
        )

    if start_date is not None:
        start_date = normalize_datetime(start_date)

    if end_date is not None:
        end_date = normalize_datetime(end_date)

    if start_date is not None and end_date is not None:
        if start_date > end_date:
            raise InvalidFilterError(
                "Start date cannot be after end date"
            )

    if start_date is not None:
        query = query.filter(
            Event.date_time >= start_date
        )

    if end_date is not None:
        query = query.filter(
            Event.date_time <= end_date
        )

    if min_price is not None and max_price is not None:
        if min_price > max_price:
            raise InvalidFilterError(
                "Minimum price cannot exceed maximum price"
            )

    if min_price is not None:
        query = query.filter(
            Event.ticket_price >= min_price
        )

    if max_price is not None:
        query = query.filter(
            Event.ticket_price <= max_price
        )

    return query.order_by(
        Event.date_time.asc()
    ).all()


# Add available seats

def add_seats(
    db: Session,
    event_id: int,
    seats: int
):
    try:
        result = db.execute(
            update(Event)
            .where(Event.id == event_id)
            .values(
                seats_available=(
                    Event.seats_available + seats
                )
            )
        )

        if result.rowcount == 0:
            raise EventNotFoundError(
                "Event not found"
            )

        db.commit()

        return get_event(db, event_id)

    except Exception:
        db.rollback()
        raise
