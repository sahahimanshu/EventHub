
from sqlalchemy import update, select
from sqlalchemy.orm import Session

from app.models import Event, Booking
from app.services.event_service import utc_now


class BookingNotFoundError(Exception):
    pass


class EventNotFoundError(Exception):
    pass


class BookingForbiddenError(Exception):
    pass


class BookingValidationError(Exception):
    pass


def book_tickets(
    db: Session,
    event_id: int,
    user_id: int,
    tickets: int
):
    try:
        result = db.execute(
            update(Event)
            .where(
                Event.id == event_id,
                Event.date_time > utc_now(),
                Event.seats_available >= tickets
            )
            .values(
                seats_available=(
                    Event.seats_available - tickets
                )
            )
            .returning(Event.ticket_price)
        ).first()

        if result is None:
            event = db.get(Event, event_id)

            if event is None:
                raise EventNotFoundError()

            if event.date_time <= utc_now():
                raise BookingValidationError(
                    "Cannot book a past event"
                )

            raise BookingValidationError(
                "Not enough available seats"
            )

        ticket_price = result[0]

        booking = Booking(
            user_id=user_id,
            event_id=event_id,
            tickets=tickets,
            total_price=ticket_price * tickets,
            booked_at=utc_now(),
            status="confirmed"
        )

        db.add(booking)
        db.commit()
        db.refresh(booking)

        return booking

    except Exception:
        db.rollback()
        raise


def get_my_bookings(
    db: Session,
    user_id: int
):
    return db.query(Booking).filter(
        Booking.user_id == user_id
    ).order_by(
        Booking.booked_at.desc()
    ).all()


def cancel_booking(
    db: Session,
    booking_id: int,
    user_id: int
):
    try:
        result = db.execute(
            update(Booking)
            .where(
                Booking.id == booking_id,
                Booking.user_id == user_id,
                Booking.status == "confirmed",
                Booking.event_id.in_(
                    select(Event.id).where(
                        Event.date_time > utc_now()
                    )
                )
            )
            .values(status="cancelled")
            .returning(
                Booking.event_id,
                Booking.tickets
            )
        ).first()

        if result is None:
            booking = db.get(
                Booking,
                booking_id
            )

            if booking is None:
                raise BookingNotFoundError()

            if booking.user_id != user_id:
                raise BookingForbiddenError()

            if booking.status == "cancelled":
                raise BookingValidationError(
                    "Booking is already cancelled"
                )

            raise BookingValidationError(
                "Cannot cancel after event starts"
            )

        event_id, tickets = result

        restored = db.execute(
            update(Event)
            .where(
                Event.id == event_id,
                Event.date_time > utc_now()
            )
            .values(
                seats_available=(
                    Event.seats_available + tickets
                )
            )
        )

        if restored.rowcount != 1:
            raise BookingValidationError(
                "Event is unavailable for cancellation"
            )

        db.commit()

        return db.get(Booking, booking_id)

    except Exception:
        db.rollback()
        raise
