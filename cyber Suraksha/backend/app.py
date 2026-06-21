from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
import pickle
import numpy as np
from datetime import datetime
import time

app = Flask(__name__)
CORS(app)

# Load the pre-trained typing model
with open('backend/models/typing_model.pkl', 'rb') as f:
    typing_model = pickle.load(f)

# Ensure user_data directory exists
os.makedirs('backend/user_data', exist_ok=True)

def extract_typing_features(typing_data):
    """Extract typing behavior features using the pre-trained model"""
    features = []
    
    for sentence_data in typing_data:
        keystroke_times = sentence_data.get('keystroke_times', [])
        if len(keystroke_times) < 2:
            continue
            
        # Calculate dwell times (time between keydown and keyup)
        dwell_times = []
        # Calculate flight times (time between keyup and next keydown)
        flight_times = []
        
        for i in range(len(keystroke_times) - 1):
            if i < len(keystroke_times) - 1:
                flight_time = keystroke_times[i + 1] - keystroke_times[i]
                flight_times.append(flight_time)
        
        # Basic feature extraction
        if flight_times:
            avg_flight_time = np.mean(flight_times)
            std_flight_time = np.std(flight_times)
            features.extend([avg_flight_time, std_flight_time])
        
        typing_speed = sentence_data.get('typing_speed', 0)
        features.append(typing_speed)
    
    return np.array(features).reshape(1, -1) if features else np.array([]).reshape(1, -1)

@app.route('/api/check_user', methods=['POST'])
def check_user():
    """Check if user profile exists"""
    data = request.json
    username = data.get('username')
    
    if not username:
        return jsonify({'error': 'Username required'}), 400
    
    profile_path = f'backend/user_data/{username}.json'
    exists = os.path.exists(profile_path)
    
    return jsonify({'exists': exists})

@app.route('/api/train', methods=['POST'])
def train_user():
    """Train user typing behavior profile"""
    data = request.json
    username = data.get('username')
    typing_data = data.get('typing_data', [])
    
    if not username or not typing_data:
        return jsonify({'error': 'Username and typing data required'}), 400
    
    try:
        # Extract features using the pre-trained model
        features = extract_typing_features(typing_data)
        
        # Create user profile
        profile = {
            'username': username,
            'created_at': datetime.now().isoformat(),
            'typing_features': features.tolist() if features.size > 0 else [],
            'training_data': typing_data
        }
        
        # Save profile
        profile_path = f'backend/user_data/{username}.json'
        with open(profile_path, 'w') as f:
            json.dump(profile, f, indent=2)
        
        return jsonify({'success': True, 'message': 'Profile trained successfully'})
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/verify', methods=['POST'])
def verify_user():
    """Verify user typing behavior"""
    data = request.json
    username = data.get('username')
    typing_data = data.get('typing_data', [])
    
    if not username or not typing_data:
        return jsonify({'error': 'Username and typing data required'}), 400
    
    try:
        # Load user profile
        profile_path = f'backend/user_data/{username}.json'
        if not os.path.exists(profile_path):
            return jsonify({'verified': False, 'message': 'User profile not found'}), 404
        
        with open(profile_path, 'r') as f:
            profile = json.load(f)
        
        # Extract features from current typing
        current_features = extract_typing_features(typing_data)
        stored_features = np.array(profile['typing_features'])
        
        if current_features.size == 0 or stored_features.size == 0:
            return jsonify({'verified': False, 'message': 'Invalid typing data'})
        
        # Simple similarity check (in a real system, use more sophisticated matching)
        try:
            if current_features.shape[1] == stored_features.shape[1]:
                similarity = np.corrcoef(current_features.flatten(), stored_features.flatten())[0, 1]
                threshold = 0.7  # Adjust threshold as needed
                verified = similarity > threshold
            else:
                verified = False
        except:
            verified = False
        
        return jsonify({
            'verified': verified,
            'message': 'Authentication successful' if verified else 'Authentication failed'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    """Handle login credentials"""
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400
    
    # Simple credential check (in production, use proper authentication)
    # For demo purposes, any non-empty credentials are valid
    if len(username) > 0 and len(password) > 0:
        return jsonify({'success': True, 'message': 'Credentials validated'})
    else:
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

if __name__ == '__main__':
    app.run(debug=True, port=5000)