from flask import Flask, render_template, request, jsonify, redirect, session
from flask_mysqldb import MySQL
from datetime import datetime
import random

app = Flask(__name__)
app.secret_key = 'your_secret_key'

# MySQL configuration
app.config['MYSQL_HOST'] = 'localhost'
app.config['MYSQL_USER'] = 'root'
app.config['MYSQL_PASSWORD'] = 'your_db_password'
app.config['MYSQL_DB'] = 'library_db'

mysql = MySQL(app)

# Home page
@app.route('/')
def home():
    if 'user_id' not in session:
        return redirect('/login')
    return render_template('home.html')

# Login page
@app.route('/login')
def login_page():
    return render_template('login.html')

# Register page
@app.route('/register')
def register_page():
    return render_template('register.html')

# Register API
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    username = data['username']
    email = data['email']
    password = data['password']

    cursor = mysql.connection.cursor()
    cursor.execute("INSERT INTO user(username, email, password, created_at) VALUES(%s,%s,%s,%s)",
                   (username, email, password, datetime.now()))
    mysql.connection.commit()
    cursor.close()
    return jsonify({'success': True, 'message': 'User registered successfully'})

# Login API
@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data['email']
    password = data['password']

    cursor = mysql.connection.cursor()
    cursor.execute("SELECT id, username FROM user WHERE email=%s AND password=%s", (email, password))
    user = cursor.fetchone()
    cursor.close()

    if user:
        session['user_id'] = user[0]
        session['username'] = user[1]
        return jsonify({'success': True, 'user': {'id': user[0], 'username': user[1]}, 'token': 'dummy-token'})
    else:
        return jsonify({'success': False, 'message': 'Invalid credentials'})

# Fetch all books
@app.route('/api/books')
def get_books():
    cursor = mysql.connection.cursor()
    cursor.execute("SELECT * FROM book")
    books = cursor.fetchall()
    cursor.close()

    books_list = []
    for b in books:
        books_list.append({
            'id': b[0],
            'title': b[1],
            'category': b[2],
            'url': b[3],
            'created_at': str(b[4])
        })
    return jsonify({'books': books_list})

# Recommendations (dummy logic for demo)
@app.route('/api/recommendations')
def get_recommendations():
    cursor = mysql.connection.cursor()
    cursor.execute("SELECT * FROM book LIMIT 3")
    recs = cursor.fetchall()
    cursor.close()

    recommendations = []
    for b in recs:
        recommendations.append({
            'title': b[1],
            'author': 'Unknown',  # You can add author column if needed
            'category': b[2],
            'url': b[3],
            'reason': 'Recommended based on your interest in ' + b[2]
        })
    return jsonify({'recommendations': recommendations})

# Trending books
@app.route('/api/trending')
def get_trending():
    cursor = mysql.connection.cursor()
    cursor.execute("SELECT * FROM book LIMIT 3")
    books = cursor.fetchall()
    cursor.close()

    trending = []
    for b in books:
        trending.append({
            'title': b[1],
            'views': random.randint(50, 150)  # Random views for demo
        })
    return jsonify({'trending': trending})

# Library stats
@app.route('/api/stats')
def get_stats():
    cursor = mysql.connection.cursor()
    cursor.execute("SELECT COUNT(*) FROM book")
    total = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM book")  # For demo, assume all available
    available = cursor.fetchone()[0]

    borrowed = total - available
    cursor.close()

    return jsonify({'total': total, 'available': available, 'borrowed': borrowed})

# Chat API
@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    msg = data['message'].lower()

    # Simple AI logic
    response = "Sorry, I don't understand. You can ask me to recommend books, search by title, or check categories."
    if 'recommend' in msg or 'suggest' in msg:
        response = "You can check the recommendations panel for suggested books!"
    elif 'search' in msg or 'find' in msg:
        response = "Use the search bar above to find books by title or author."
    elif 'category' in msg or 'type' in msg:
        response = "We have Fiction, Comedy, Horror, College, School, and Educational categories."

    return jsonify({'response': response})

if __name__ == '__main__':
    app.run(debug=True)
