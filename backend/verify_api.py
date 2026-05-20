import sys
import os
import json
import urllib.request
import urllib.error

# Add the parent directory to sys.path so we can import app
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    import chess
except ImportError:
    print("WARNING: 'python-chess' is not installed. Run 'pip install python-chess'")

def test_backend_locally_without_server():
    print("=== Testing Search Engine and Controller Logic Locally (No Server Needed) ===")
    try:
        from app.engine import get_best_move
        from app.main import next_move, NextMoveRequest, health_check
        
        # Test health check
        health = health_check()
        print(f"Health check test: SUCCESS -> {health}")
        
        # Test easy level
        start_fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        payload = NextMoveRequest(fen=start_fen, difficulty="easy")
        res = next_move(payload)
        print(f"Engine move (easy): SUCCESS -> best_move: {res.best_move}, move: {res.move}")
        
        # Test medium level using difficulty
        payload_med = NextMoveRequest(fen=start_fen, difficulty="medium")
        res_med = next_move(payload_med)
        print(f"Engine move (medium via difficulty): SUCCESS -> best_move: {res_med.best_move}, move: {res_med.move}")
        
        # Test hard level using level
        payload_hard = NextMoveRequest(fen=start_fen, level="hard")
        res_hard = next_move(payload_hard)
        print(f"Engine move (hard via level): SUCCESS -> best_move: {res_hard.best_move}, move: {res_hard.move}")
        
        print("Local controller and engine tests: ALL PASSED\n")
        return True
    except Exception as e:
        print(f"Local controller and engine tests: FAILED -> {e}\n")
        return False

def test_running_server(url="http://localhost:8000"):
    print(f"=== Testing Running FastAPI Server at {url} ===")
    
    # 1. Test Health Endpoint
    try:
        health_url = f"{url}/api/health"
        print(f"Sending GET to {health_url}...")
        with urllib.request.urlopen(health_url, timeout=5) as response:
            status_code = response.getcode()
            body = response.read().decode('utf-8')
            print(f"Health response code: {status_code}")
            print(f"Health response body: {body}")
            if status_code != 200:
                print("FAIL: Health check did not return 200")
                return False
    except urllib.error.URLError as e:
        print(f"FAIL: Could not connect to server at {url}. Make sure FastAPI server is running.")
        print(f"Error: {e}")
        return False

    # 2. Test Next Move Endpoint with 'difficulty' payload
    try:
        move_url = f"{url}/api/next-move"
        start_fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        
        # Payload 1: Using 'difficulty'
        payload1 = {"fen": start_fen, "difficulty": "medium"}
        print(f"Sending POST to {move_url} with difficulty payload: {payload1}...")
        req1 = urllib.request.Request(
            move_url,
            data=json.dumps(payload1).encode('utf-8'),
            headers={'Content-Type': 'application/json'}
        )
        with urllib.request.urlopen(req1, timeout=10) as response:
            status_code = response.getcode()
            body = json.loads(response.read().decode('utf-8'))
            print(f"Response code: {status_code}")
            print(f"Response body: {body}")
            if "best_move" not in body or "move" not in body:
                print("FAIL: Response missing 'best_move' or 'move' key")
                return False
            print(f"SUCCESS: Server returned best_move={body['best_move']}, move={body['move']}")
            
        # Payload 2: Using 'level'
        payload2 = {"fen": start_fen, "level": "easy"}
        print(f"Sending POST to {move_url} with level payload: {payload2}...")
        req2 = urllib.request.Request(
            move_url,
            data=json.dumps(payload2).encode('utf-8'),
            headers={'Content-Type': 'application/json'}
        )
        with urllib.request.urlopen(req2, timeout=10) as response:
            status_code = response.getcode()
            body = json.loads(response.read().decode('utf-8'))
            print(f"Response code: {status_code}")
            print(f"Response body: {body}")
            if "best_move" not in body or "move" not in body:
                print("FAIL: Response missing 'best_move' or 'move' key")
                return False
            print(f"SUCCESS: Server returned best_move={body['best_move']}, move={body['move']}")
            
        print("Server integration tests: ALL PASSED\n")
        return True
    except Exception as e:
        print(f"FAIL: Request failed -> {e}\n")
        return False

if __name__ == "__main__":
    local_ok = test_backend_locally_without_server()
    
    # Try testing running server. Let user pass host/port if different.
    server_url = "http://localhost:8000"
    if len(sys.argv) > 1:
        server_url = sys.argv[1]
    
    server_ok = test_running_server(server_url)
    
    if local_ok and server_ok:
        print("All API verification tests completed successfully!")
        sys.exit(0)
    elif local_ok:
        print("Local offline checks passed, but the running server was not reachable or failed.")
        print("To start the server, run: uvicorn app.main:app --reload")
        sys.exit(1)
    else:
        print("Verification failed.")
        sys.exit(2)
