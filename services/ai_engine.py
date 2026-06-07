import random

ROLE_KEYWORDS = {
    'data_scientist':   ['data', 'ml', 'machine learning', 'ai', 'analytics', 'deep learning', 'nlp', 'statistics', 'pandas', 'tensorflow'],
    'full_stack':       ['full stack', 'fullstack', 'web', 'frontend', 'backend', 'react', 'node', 'django', 'flask', 'html', 'css', 'javascript'],
    'competitive':      ['competitive', 'contest', 'cp', 'icpc', 'codeforces', 'leetcode', 'olympiad', 'acm'],
    'backend_engineer': ['backend', 'api', 'server', 'microservices', 'sql', 'database', 'devops', 'docker', 'kubernetes', 'cloud'],
    'mobile_dev':       ['mobile', 'android', 'ios', 'flutter', 'kotlin', 'swift', 'react native'],
    'dsa_enthusiast':   ['dsa', 'data structures', 'algorithms', 'graph', 'tree', 'dp', 'dynamic programming'],
}

PERSONAS = {
    'competitive_programmer': {
        'headlines': [
            "Competitive Programmer | {hard}+ Hard Problems Solved",
            "Algorithm Specialist | {total} GfG Problems Conquered",
            "CP Enthusiast | Ranked Developer | {hard} Hard Solutions",
        ],
        'bios': [
            "Solving hard problems daily. {hard} hard, {medium} medium, {easy} easy problems on GfG with {streak}-day streak.",
            "Algorithm enthusiast & competitive programmer. {total} total GfG problems. Streak: {streak} days and counting.",
        ],
        'tags': [['C++', 'Algorithms', 'DP', 'Graph Theory', 'Binary Search'],
                 ['Python', 'DSA', 'Competitive Programming', 'Data Structures', 'ICPC']],
        'theme': 'cyberpunk', 'accent': '#FF00D4',
        'ribbon': 'Expert'
    },
    'data_scientist': {
        'headlines': [
            "Data Scientist | ML Engineer | GfG Developer",
            "AI/ML Enthusiast | {total} Problems | Data Nerd",
            "Machine Learning Developer | Analytics Expert",
        ],
        'bios': [
            "Bridging statistics and code. {total} problems solved, passionate about ML/AI applications.",
            "Building intelligent systems. GfG streak: {streak} days. Focused on data-driven problem solving.",
        ],
        'tags': [['Python', 'Machine Learning', 'Deep Learning', 'Pandas', 'TensorFlow'],
                 ['Python', 'Data Science', 'SQL', 'Scikit-learn', 'NLP']],
        'theme': 'midnight', 'accent': '#00B4D8',
        'ribbon': 'AI/ML'
    },
    'full_stack_dev': {
        'headlines': [
            "Full Stack Developer | {total} GfG Problems Solved",
            "Web Engineer | Frontend + Backend | GfG Active",
            "Full Stack Dev | {streak}-Day Coding Streak",
        ],
        'bios': [
            "Building end-to-end applications. {total} problems solved. React/Node specialist with strong DSA foundation.",
            "Full-stack developer who codes daily. {streak}-day GfG streak. {total} problems across all difficulties.",
        ],
        'tags': [['JavaScript', 'React', 'Node.js', 'Python', 'SQL'],
                 ['TypeScript', 'Vue.js', 'Django', 'REST APIs', 'MongoDB']],
        'theme': 'gfg', 'accent': '#2F8D46',
        'ribbon': 'Full Stack'
    },
    'consistent_coder': {
        'headlines': [
            "Consistent Coder | {streak}-Day GfG Streak",
            "Daily Developer | Building Code Habits | GfG",
            "Code Every Day | {streak} Days Streak | {total} Solved",
        ],
        'bios': [
            "Consistency is key. {streak}-day active coding streak on GfG. {total} problems solved and growing.",
            "Daily coder committed to improvement. {streak}-day streak, {total} problems solved on GeeksforGeeks.",
        ],
        'tags': [['Python', 'DSA', 'Daily Coding', 'Problem Solving', 'Algorithms'],
                 ['Java', 'Data Structures', 'GfG', 'Consistency', 'Practice']],
        'theme': 'gfg', 'accent': '#3CB95A',
        'ribbon': 'Consistent'
    },
    'backend_engineer': {
        'headlines': [
            "Backend Engineer | Systems Developer | GfG Active",
            "Server-Side Specialist | {total} Problems | APIs",
            "Backend Dev | Microservices | {streak}-Day Streak",
        ],
        'bios': [
            "Architecting robust systems. {total} GfG problems solved. Focused on scalable backend solutions.",
            "Backend-first developer with {total} problems solved. Building APIs and distributed systems.",
        ],
        'tags': [['Python', 'APIs', 'SQL', 'Docker', 'Microservices'],
                 ['Java', 'Spring Boot', 'Databases', 'System Design', 'Cloud']],
        'theme': 'obsidian', 'accent': '#8E9EAB',
        'ribbon': 'Backend'
    },
    'aspiring_dev': {
        'headlines': [
            "Aspiring Developer | Learning DSA | GfG",
            "CS Student | {total} Problems Solved on GfG",
            "Future Engineer | {easy} Easy | {medium} Medium | Growing",
        ],
        'bios': [
            "On a journey to master DSA. {total} problems solved so far. Learning something new every day on GfG.",
            "CS enthusiast building a strong foundation. {total} GfG problems solved. Streak: {streak} days.",
        ],
        'tags': [['Python', 'Data Structures', 'Algorithms', 'GfG Learner', 'CS Student'],
                 ['C++', 'Arrays', 'Linked Lists', 'Sorting', 'Beginner DSA']],
        'theme': 'gfg', 'accent': '#2F8D46',
        'ribbon': 'Rising'
    },
}

def detect_persona(prompt_text, easy, medium, hard, streak, total):
    """Detect best persona from keyword matching + stat analysis."""
    prompt_lower = prompt_text.lower() if prompt_text else ''

    # Keyword matching (highest priority)
    kw_scores = {role: 0 for role in ROLE_KEYWORDS}
    for role, keywords in ROLE_KEYWORDS.items():
        for kw in keywords:
            if kw in prompt_lower:
                kw_scores[role] += 1

    best_kw_role = max(kw_scores, key=kw_scores.get)
    if kw_scores[best_kw_role] > 0:
        kw_to_persona = {
            'data_scientist': 'data_scientist',
            'full_stack': 'full_stack_dev',
            'competitive': 'competitive_programmer',
            'backend_engineer': 'backend_engineer',
            'mobile_dev': 'full_stack_dev',
            'dsa_enthusiast': 'consistent_coder',
        }
        return kw_to_persona.get(best_kw_role, 'consistent_coder')

    # Stat-based fallback
    if hard > 40:
        return 'competitive_programmer'
    if hard > 15 and medium > 50:
        return 'competitive_programmer'
    if streak > 25:
        return 'consistent_coder'
    if total > 300:
        return 'backend_engineer'
    if total > 150:
        return 'full_stack_dev'
    if total > 50:
        return 'aspiring_dev'
    return 'aspiring_dev'

def fill_template(template_str, easy, medium, hard, streak, total):
    return template_str.format(easy=easy, medium=medium, hard=hard, streak=streak, total=total)
