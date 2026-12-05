from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.app.db import init_db
from backend.app.routes.products import router as products_router
from backend.app.routes.orders import router as orders_router
from backend.app.routes.admin import router as admin_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Tạo thư mục data nếu chưa có
    data_dir = Path(__file__).parent.parent.parent / "data"
    data_dir.mkdir(exist_ok=True)
    init_db()
    yield


app = FastAPI(title="Take Ownership API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products_router)
app.include_router(orders_router)
app.include_router(admin_router)

# Serve ảnh sản phẩm
seed_images_path = Path(__file__).parent.parent.parent / "seed" / "images"
if seed_images_path.exists():
    app.mount("/images", StaticFiles(directory=str(seed_images_path)), name="images")


@app.get("/api/health")
def health():
    return {"status": "ok"}
