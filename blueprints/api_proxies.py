from flask import Blueprint, jsonify, request
import requests
import datetime

api_proxies_bp = Blueprint('api_proxies', __name__)

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
    "Accept": "application/json, text/plain, */*",
    "Content-Type": "application/json"
}

@api_proxies_bp.route('/api/profile/<handle>')
def get_profile(handle):
    url = f"https://communityapi.geeksforgeeks.org/post/user/{handle}/?fetch_type=posts&page=1"
    try:
        r = requests.get(url, headers=HEADERS, timeout=10)
        return jsonify(r.json()), r.status_code
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api_proxies_bp.route('/api/submissions/<handle>', methods=['GET', 'POST'])
def get_submissions(handle):
    url = "https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/"
    try:
        r = requests.post(url, json={"handle": handle, "requestType": "", "year": "", "month": ""}, headers=HEADERS, timeout=10)
        return jsonify(r.json()), r.status_code
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api_proxies_bp.route('/api/submissions-year/<handle>', methods=['GET', 'POST'])
def get_submissions_year(handle):
    year = request.args.get('year', str(datetime.datetime.now().year))
    url = "https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/"
    try:
        r = requests.post(url, json={"handle": handle, "requestType": "getYearwiseUserSubmissions", "year": year, "month": ""}, headers=HEADERS, timeout=10)
        return jsonify(r.json()), r.status_code
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api_proxies_bp.route('/api/image-proxy')
def image_proxy():
    img_url = request.args.get('url')
    if not img_url:
        return "Missing url", 400
    try:
        r = requests.get(img_url, headers=HEADERS, timeout=15)
        return r.content, r.status_code, {
            'Content-Type': r.headers.get('Content-Type', 'image/jpeg'),
            'Access-Control-Allow-Origin': '*'
        }
    except Exception as e:
        return str(e), 500
