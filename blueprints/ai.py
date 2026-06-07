from flask import Blueprint, jsonify, request
import random
from services.ai_engine import PERSONAS, detect_persona, fill_template

ai_bp = Blueprint('ai', __name__)

@ai_bp.route('/api/ai/suggest', methods=['POST'])
def ai_suggest():
    data = request.get_json() or {}
    handle   = data.get('handle', 'developer')
    prompt   = data.get('prompt', '')
    role     = data.get('role', '')           # optional explicit role
    stats    = data.get('stats', {})
    seed     = data.get('seed', random.randint(0, 999))  # for variation

    easy   = int(stats.get('easy',   0))
    medium = int(stats.get('medium', 0))
    hard   = int(stats.get('hard',   0))
    streak = int(stats.get('streak', 0))
    total  = easy + medium + hard

    # Explicit role override takes top priority
    persona_key = role if role in PERSONAS else detect_persona(prompt, easy, medium, hard, streak, total)
    persona = PERSONAS[persona_key]

    rng = random.Random(seed)
    headline_tmpl = rng.choice(persona['headlines'])
    bio_tmpl      = rng.choice(persona['bios'])
    tags          = rng.choice(persona['tags'])

    headline = fill_template(headline_tmpl, easy, medium, hard, streak or 1, total or 1)
    bio      = fill_template(bio_tmpl,      easy, medium, hard, streak or 1, total or 1)

    # Reasoning text
    reasonings = [
        f"Matched '{persona_key.replace('_', ' ').title()}' profile based on {total} problems solved.",
        f"Stats analysis: {hard} hard problems, {streak}-day streak → {persona_key.replace('_', ' ')} persona.",
        f"Keyword/stat match → {persona_key.replace('_', ' ').title()} style applied.",
    ]

    return jsonify({
        'status': 'success',
        'persona': persona_key,
        'result': {
            'headline':    headline,
            'bio':         bio,
            'tags':        tags,
            'theme':       persona['theme'],
            'accentColor': persona['accent'],
            'ribbon':      persona.get('ribbon', 'Dev'),
            'reasoning':   rng.choice(reasonings),
        }
    })

@ai_bp.route('/api/ai/roles')
def ai_roles():
    """Return available role options for the dropdown."""
    roles = [
        {'key': '',                      'label': 'Auto-detect from stats'},
        {'key': 'competitive_programmer','label': 'Competitive Programmer'},
        {'key': 'data_scientist',        'label': 'Data Scientist / ML Engineer'},
        {'key': 'full_stack_dev',        'label': 'Full Stack Developer'},
        {'key': 'backend_engineer',      'label': 'Backend / Systems Engineer'},
        {'key': 'consistent_coder',      'label': 'Consistent Daily Coder'},
        {'key': 'aspiring_dev',          'label': 'Aspiring Developer / Student'},
    ]
    return jsonify({'roles': roles})
