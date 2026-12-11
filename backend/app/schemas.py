
from datetime import datetime, timezone
from decimal import Decimal

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ConfigDict,
    field_validator
)


class UserRegister(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class EventCreate(BaseModel):
    event_code: str = Field(min_length=1, max_length=50)

    name: str = Field(min_length=2, max_length=200)

    venue: str = Field(min_length=2, max_length=200)

    category: str = Field(min_length=2, max_length=100)

    date_time: datetime

    ticket_price: Decimal = Field(
        ge=0,
        max_digits=12,
        decimal_places=2
    )

    seats_available: int = Field(
        ge=0,
        strict=True
    )

    @field_validator("event_code")
    @classmethod
    def normalize_event_code(cls, value):
        value = value.strip().upper()

        if not value:
            raise ValueError("Event code cannot be empty")

        return value

    @field_validator("date_time")
    @classmethod
    def normalize_date_time(cls, value):
        if value.tzinfo is None:
            raise ValueError(
                "Date and time must include a timezone"
            )

        return value.astimezone(
            timezone.utc
        ).replace(tzinfo=None)


class EventUpdate(EventCreate):
    pass


class EventResponse(BaseModel):
    id: int
    event_code: str
    name: str
    venue: str
    category: str
    date_time: datetime
    ticket_price: Decimal
    seats_available: int

    model_config = ConfigDict(from_attributes=True)

    @field_validator("date_time")
    @classmethod
    def include_timezone(cls, value):
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc)

        return value.astimezone(timezone.utc)


class AddSeatsRequest(BaseModel):
    seats: int = Field(
        gt=0,
        strict=True
    )

class BookingRequest(BaseModel):
    tickets: int = Field(
        gt=0,
        strict=True
    )


class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: Decimal
    booked_at: datetime
    status: str
    event: EventResponse

    model_config = ConfigDict(
        from_attributes=True
    )

    @field_validator("booked_at")
    @classmethod
    def include_booking_timezone(cls, value):
        if value.tzinfo is None:
            return value.replace(
                tzinfo=timezone.utc
            )

        return value.astimezone(timezone.utc)
