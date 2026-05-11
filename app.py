from flask import Flask, request, jsonify

app = Flask(__name__)

@app.after_request
def add_cors_headers(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'POST,OPTIONS')
    return response

@app.route('/calculate_bmr', methods=['POST'])
def calculate_bmr():
    data = request.json
    gender = data.get('gender')
    weight = float(data.get('weight'))
    height = float(data.get('height'))
    age = int(data.get('age'))
    
    if gender == 'male':
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age)
    else:
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age)
    
    return jsonify({'bmr': round(bmr, 0)})

if __name__ == '__main__':
    app.run(debug=True)