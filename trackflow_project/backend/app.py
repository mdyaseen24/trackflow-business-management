from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

# Database connection helper
def get_db_connection():
    try:
        db = mysql.connector.connect(
            host="localhost",
            user="root",
            password="",
            database="trackflow"
        )
        return db
    except Exception as e:
        print(f"Error connecting to database: {e}")
        return None

# Helper to log actions
def log_action(action_description):
    db = get_db_connection()
    if db:
        try:
            cursor = db.cursor()
            sql = "INSERT INTO logs (action) VALUES (%s)"
            cursor.execute(sql, (action_description,))
            db.commit()
            cursor.close()
        except Exception as e:
            print(f"Error logging action: {e}")
        finally:
            db.close()

# Home
@app.route("/")
def home():
    return jsonify({"message": "TrackFlow Backend Running"})

# --- ORDERS ---
@app.route("/orders", methods=["GET"])
@app.route("/api/orders", methods=["GET"]) # Kept for frontend compatibility
def get_orders():
    db = get_db_connection()
    if not db: return jsonify({"error": "Database error"}), 500
    try:
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT * FROM orders")
        orders = cursor.fetchall()
        cursor.close()
        return jsonify(orders)
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

@app.route("/orders", methods=["POST"])
@app.route("/api/add-order", methods=["POST"]) # Kept for frontend compatibility
def add_order():
    data = request.json
    db = get_db_connection()
    if not db: return jsonify({"error": "Database error"}), 500
    try:
        cursor = db.cursor()
        sql = "INSERT INTO orders (product_name, quantity, price, status) VALUES (%s, %s, %s, %s)"
        val = (
            data.get("product_name"),
            data.get("quantity"),
            data.get("price"),
            data.get("status", "Pending")
        )
        cursor.execute(sql, val)
        db.commit()
        cursor.close()
        
        # Log the action (bonus)
        log_action(f"Order created: {data.get('product_name')}")
        
        return jsonify({"message": "Order added successfully"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

@app.route("/orders/<int:id>", methods=["PUT"])
def update_order(id):
    data = request.json
    db = get_db_connection()
    if not db: return jsonify({"error": "Database error"}), 500
    try:
        cursor = db.cursor()
        sql = "UPDATE orders SET status = %s WHERE id = %s"
        cursor.execute(sql, (data.get("status"), id))
        db.commit()
        cursor.close()
        return jsonify({"message": "Order updated successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

@app.route("/orders/<int:id>", methods=["DELETE"])
def delete_order(id):
    db = get_db_connection()
    if not db: return jsonify({"error": "Database error"}), 500
    try:
        cursor = db.cursor()
        cursor.execute("DELETE FROM orders WHERE id = %s", (id,))
        db.commit()
        cursor.close()
        
        # Log the action (bonus)
        log_action(f"Order deleted ID: {id}")
        
        return jsonify({"message": "Order deleted successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

# --- STAFF ---
@app.route("/staff", methods=["GET"])
def get_staff():
    db = get_db_connection()
    if not db: return jsonify({"error": "Database error"}), 500
    try:
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT * FROM users")
        users = cursor.fetchall()
        cursor.close()
        return jsonify(users)
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

@app.route("/staff", methods=["POST"])
def add_staff():
    data = request.json
    db = get_db_connection()
    if not db: return jsonify({"error": "Database error"}), 500
    try:
        cursor = db.cursor()
        sql = "INSERT INTO users (name, role, salary, join_date) VALUES (%s, %s, %s, %s)"
        val = (data.get("name"), data.get("role"), data.get("salary"), data.get("join_date"))
        cursor.execute(sql, val)
        db.commit()
        cursor.close()
        return jsonify({"message": "Staff added successfully"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

@app.route("/staff/<int:id>", methods=["DELETE"])
def delete_staff(id):
    db = get_db_connection()
    if not db: return jsonify({"error": "Database error"}), 500
    try:
        cursor = db.cursor()
        cursor.execute("DELETE FROM users WHERE id = %s", (id,))
        db.commit()
        cursor.close()
        return jsonify({"message": "Staff deleted successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

# --- SALES ---
@app.route("/sales-summary", methods=["GET"])
def get_sales_summary():
    db = get_db_connection()
    if not db: return jsonify({"error": "Database error"}), 500
    try:
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT SUM(revenue) as total_revenue, SUM(cost) as total_cost, SUM(profit) as total_profit FROM sales")
        summary = cursor.fetchone()
        cursor.close()
        return jsonify({
            "total_revenue": summary["total_revenue"] if summary["total_revenue"] else 0,
            "total_cost": summary["total_cost"] if summary["total_cost"] else 0,
            "total_profit": summary["total_profit"] if summary["total_profit"] else 0
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

# --- INVOICE ---
@app.route("/invoice/<int:order_id>", methods=["POST"])
def generate_invoice(order_id):
    db = get_db_connection()
    if not db: return jsonify({"error": "Database error"}), 500
    try:
        cursor = db.cursor(dictionary=True)
        # Verify order exists and grab price/quantity
        cursor.execute("SELECT * FROM orders WHERE id = %s", (order_id,))
        order = cursor.fetchone()
        if not order:
            cursor.close()
            return jsonify({"error": "Order not found"}), 404
            
        total_amount = order['price'] * order['quantity']
        
        sql = "INSERT INTO invoices (order_id, total_amount) VALUES (%s, %s)"
        cursor.execute(sql, (order_id, total_amount))
        db.commit()
        invoice_id = cursor.lastrowid
        cursor.close()
        return jsonify({"message": "Invoice generated successfully", "invoice_id": invoice_id}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

@app.route("/invoice/<int:id>", methods=["GET"])
def get_invoice(id):
    db = get_db_connection()
    if not db: return jsonify({"error": "Database error"}), 500
    try:
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT * FROM invoices WHERE id = %s", (id,))
        invoice = cursor.fetchone()
        cursor.close()
        if invoice:
            return jsonify(invoice)
        else:
            return jsonify({"error": "Invoice not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

# --- DASHBOARD ---
@app.route("/dashboard", methods=["GET"])
def get_dashboard():
    db = get_db_connection()
    if not db: return jsonify({"error": "Database error"}), 500
    try:
        cursor = db.cursor(dictionary=True)
        dashboard_data = {
            "total_orders": 0,
            "pending_orders": 0,
            "completed_orders": 0,
            "total_revenue": 0,
            "total_profit": 0
        }
        
        # Order statistics
        cursor.execute("SELECT COUNT(*) as count FROM orders")
        res = cursor.fetchone()
        if res and res["count"]: dashboard_data["total_orders"] = res["count"]
        
        cursor.execute("SELECT COUNT(*) as count FROM orders WHERE status = 'Pending'")
        res = cursor.fetchone()
        if res and res["count"]: dashboard_data["pending_orders"] = res["count"]
        
        cursor.execute("SELECT COUNT(*) as count FROM orders WHERE status = 'Completed'")
        res = cursor.fetchone()
        if res and res["count"]: dashboard_data["completed_orders"] = res["count"]
        
        # Financial statistics
        cursor.execute("SELECT SUM(revenue) as total_revenue, SUM(profit) as total_profit FROM sales")
        sales_res = cursor.fetchone()
        if sales_res:
            dashboard_data["total_revenue"] = sales_res["total_revenue"] if sales_res["total_revenue"] else 0
            dashboard_data["total_profit"] = sales_res["total_profit"] if sales_res["total_profit"] else 0
            
        cursor.close()
        return jsonify(dashboard_data)
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

if __name__ == "__main__":
    app.run(port=5000, debug=True)