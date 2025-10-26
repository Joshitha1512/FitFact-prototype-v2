# auth.py
import os
from datetime import datetime, timedelta
from jose import jwt
from passlib.context import CryptContext

# Secret key and algorithm
SECRET_KEY = os.getenv("SECRET_KEY", "YOUR_SECRET_KEY")  # fallback if env not set
ALGORITHM = os.getenv("ALGORITHM", "YOUR_ALG_KEY")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 30))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Password hashing utilities
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

# JWT token creation
def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# Placeholder user functions (replace with DB queries)
fake_db = {}  # simple in-memory store

def register_user(email: str, password: str):
    if email in fake_db:
        raise ValueError("User already exists")
    hashed = hash_password(password)
    fake_db[email] = {"email": email, "password": hashed}
    return fake_db[email]

def login_user(email: str, password: str):
    user = fake_db.get(email)
    if not user or not verify_password(password, user["password"]):
        raise ValueError("Invalid credentials")
    token = create_access_token({"sub": email})
    return {"access_token": token, "token_type": "bearer"}

def get_current_user(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
        if email is None:
            raise ValueError("Invalid token")
        user = fake_db.get(email)
        if user is None:
            raise ValueError("User not found")
        return user
    except jwt.JWTError:
        raise ValueError("Invalid token")
