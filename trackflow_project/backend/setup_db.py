import mysql.connector

try:
    print("Attempting to connect to MySQL to initialize the TrackFlow database...")
    db = mysql.connector.connect(
        host="localhost",
        user="root",
        password=""
    )
    cursor = db.cursor()
    cursor.execute("CREATE DATABASE IF NOT EXISTS trackflow")
    cursor.close()
    db.close()
    print("Database 'trackflow' verified.")

    db = mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="trackflow"
    )
    cursor = db.cursor()
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_name VARCHAR(255),
        quantity INT,
        price DECIMAL(10, 2),
        status VARCHAR(50) DEFAULT 'Pending'
    )
    """)
    print("orders table verified.")
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255),
        role VARCHAR(100),
        salary DECIMAL(10, 2),
        join_date DATE
    )
    """)
    print("users table verified.")
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS sales (
        id INT AUTO_INCREMENT PRIMARY KEY,
        revenue DECIMAL(10, 2),
        cost DECIMAL(10, 2),
        profit DECIMAL(10, 2)
    )
    """)
    print("sales table verified.")
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS invoices (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT,
        total_amount DECIMAL(10, 2)
    )
    """)
    print("invoices table verified.")
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        action VARCHAR(255)
    )
    """)
    print("logs table verified.")

    db.commit()
    cursor.close()
    print("SUCCESS: Database schema fully mapped and created. The backend will now function natively.")

except Exception as e:
    print(f"FATAL ERROR: Could not map database dependencies. Exception: {e}")
