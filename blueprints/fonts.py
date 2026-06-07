import os
from flask import Blueprint, jsonify, request, current_app
from werkzeug.utils import secure_filename

fonts_bp = Blueprint('fonts', __name__)

ALLOWED_FONT_EXT = {'ttf', 'otf', 'woff', 'woff2'}

def get_font_dir():
    font_dir = os.path.join(current_app.static_folder, 'fonts', 'user')
    os.makedirs(font_dir, exist_ok=True)
    return font_dir

@fonts_bp.route('/api/fonts/upload', methods=['POST'])
def upload_font():
    if 'font' not in request.files:
        return jsonify({'error': 'No font file'}), 400
    file = request.files['font']
    if not file.filename or '.' not in file.filename:
        return jsonify({'error': 'Invalid file'}), 400
    ext = file.filename.rsplit('.', 1)[-1].lower()
    if ext not in ALLOWED_FONT_EXT:
        return jsonify({'error': f'Allowed: {", ".join(ALLOWED_FONT_EXT)}'}), 400

    filename  = secure_filename(file.filename)
    font_name = filename.rsplit('.', 1)[0].replace('-', ' ').replace('_', ' ').title()
    font_dir = get_font_dir()
    file.save(os.path.join(font_dir, filename))
    fmt_map   = {'ttf': 'truetype', 'otf': 'opentype', 'woff': 'woff', 'woff2': 'woff2'}
    font_url  = f'/static/fonts/user/{filename}'
    decl = f"@font-face{{font-family:'{font_name}';src:url('{font_url}') format('{fmt_map[ext]}');font-display:swap;}}"
    return jsonify({'status': 'success', 'fontName': font_name, 'fontUrl': font_url, 'cssDeclaration': decl})

@fonts_bp.route('/api/fonts/list')
def list_fonts():
    fonts = []
    font_dir = get_font_dir()
    if os.path.exists(font_dir):
        for fname in os.listdir(font_dir):
            if '.' in fname and fname.rsplit('.', 1)[-1].lower() in ALLOWED_FONT_EXT:
                name = fname.rsplit('.', 1)[0].replace('-', ' ').replace('_', ' ').title()
                ext  = fname.rsplit('.', 1)[-1].lower()
                fmt  = {'ttf': 'truetype', 'otf': 'opentype', 'woff': 'woff', 'woff2': 'woff2'}.get(ext, 'truetype')
                fonts.append({'name': name, 'url': f'/static/fonts/user/{fname}', 'format': fmt})
    return jsonify({'fonts': fonts})
