
from getpass import getpass

from app.database import Base, engine, SessionLocal
from app.models import User
from app.schemas import UserRegister
from app.security import hash_password


def create_admin():
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        print("\n===== EventHub Admin Setup =====\n")

        name = input("Enter admin name: ").strip()
        email = input("Enter admin email: ").strip().lower()

        password = getpass("Enter admin password: ")
        confirm_password = getpass("Confirm password: ")

        if password != confirm_password:
            print("Passwords do not match.")
            return

        try:
            data = UserRegister(
                name=name,
                email=email,
                password=password
            )
        except ValueError as error:
            print(f"Invalid admin details: {error}")
            return

        existing_user = db.query(User).filter(
            User.email == email
        ).first()

        if existing_user:
            print("An account with this email already exists.")
            return

        admin = User(
            name=data.name,
            email=email,
            password_hash=hash_password(data.password),
            role="admin"
        )

        db.add(admin)
        db.commit()
        db.refresh(admin)

        print("\nAdmin account created successfully!")
        print(f"Admin ID: {admin.id}")
        print(f"Name: {admin.name}")
        print(f"Email: {admin.email}")
        print(f"Role: {admin.role}")

    except Exception as error:
        db.rollback()
        print(f"Error creating admin: {error}")

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
