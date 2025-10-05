"""Create MySQL database using credentials from environment or .env

Usage:
  python scripts/create_db.py

It will read from environment variables: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
If a .env file exists and python-dotenv is installed, it will be loaded automatically.
"""
import os
import sys

try:
    from dotenv import load_dotenv
    load_dotenv()
except Exception:
    pass

DB_HOST = os.getenv('DB_HOST', '127.0.0.1')
DB_PORT = int(os.getenv('DB_PORT', 3306))
DB_USER = os.getenv('DB_USER', 'root')
DB_PASSWORD = os.getenv('DB_PASSWORD', '')
DB_NAME = os.getenv('DB_NAME', 'finance_erp_db')

print(f"Attempting to create database '{DB_NAME}' on {DB_HOST}:{DB_PORT} as user '{DB_USER}'")

# Try mysqlclient (MySQLdb) first, fallback to pymysql
conn = None
try:
    import MySQLdb
    conn = MySQLdb.connect(host=DB_HOST, port=DB_PORT, user=DB_USER, passwd=DB_PASSWORD)
    cursor = conn.cursor()
    cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{DB_NAME}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
    print("Database created or already exists (mysqlclient).")
    cursor.close()
    conn.close()
    sys.exit(0)
except Exception as e:
    print("mysqlclient/MySQLdb not available or failed: ", str(e))

try:
    import pymysql
    conn = pymysql.connect(host=DB_HOST, port=DB_PORT, user=DB_USER, password=DB_PASSWORD)
    cursor = conn.cursor()
    cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{DB_NAME}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
    print("Database created or already exists (pymysql).")
    cursor.close()
    conn.close()
    sys.exit(0)
except Exception as e:
    print("pymysql not available or failed: ", str(e))

print("Failed to create database. Ensure MySQL server is running and credentials are correct.")
sys.exit(2)
