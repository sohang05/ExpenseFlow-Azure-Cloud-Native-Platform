# Backend

cd backend
python -m venv .venv
pip install -r requirements.txt
uvicorn server:app --reload --host 0.0.0.0 --port 8000 

# Frontend

cd frontend
npm install
npm run dev

# Mongo

docker run -d \
  --name mongodb \
  -p 27017:27017 \
  mongo:8