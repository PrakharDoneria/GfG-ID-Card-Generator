import os
from flask import Flask, render_template
from blueprints.api_proxies import api_proxies_bp
from blueprints.ai import ai_bp
from blueprints.fonts import fonts_bp

app = Flask(__name__, template_folder='templates', static_folder='static')

# Register blueprints
app.register_blueprint(api_proxies_bp)
app.register_blueprint(ai_bp)
app.register_blueprint(fonts_bp)

# Ensure the custom fonts folder exists at startup
font_dir = os.path.join(app.static_folder, 'fonts', 'user')
os.makedirs(font_dir, exist_ok=True)

@app.route('/')
def index():
    return render_template('index.html')

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
