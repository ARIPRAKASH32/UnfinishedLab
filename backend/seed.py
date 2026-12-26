import sqlite3
from pathlib import Path
from .security import hash_password


def seed_db(db_path: str) -> None:
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")

    if conn.execute("SELECT COUNT(*) FROM users").fetchone()[0] > 0:
        conn.close()
        return

    pw = hash_password("password123")
    users = [
        ("Maya Patel", "maya", "maya@museum.local", pw, "", "Product tinkerer collecting half-built browser tools."),
        ("Arjun Rao", "arjun", "arjun@museum.local", pw, "", "Hardware hobbyist & indie coder."),
        ("Lin Chen", "lin", "lin@museum.local", pw, "", "Illustrator and creative coder."),
    ]
    conn.executemany(
        "INSERT INTO users (name, username, email, password_hash, avatar_url, bio) VALUES (?, ?, ?, ?, ?, ?)",
        users,
    )

    # Projects: #1 -> #2 -> #3 (3-level remix chain), #4 (soft-deleted) -> #5, plus 15 more (20 total)
    projects = [
        (1, "Pocket Plant Whisperer", "A tiny web app that tracks houseplant watering.", "code", "no_time", "Final exams hit right after the prototype.", 42, "", 1, None, 1, 1, None, 0),
        (2, "Pocket Plant Whisperer v2", "Continued Maya's plant tracker with reminders.", "code", "got_stuck", "Tangled in timezone daylight-saving math.", 68, "", 2, 1, 1, 1, "continue", 0),
        (3, "Illustrated Field Guide: Sad Plants", "Remixed into a cozy visual leaf field guide.", "drawing", "lost_interest", "Drew 14 leaves before starting a zine.", 55, "", 3, 2, 1, 1, "remix", 0),
        (4, "Bus Stop Poetry Printer", "Thermal printer concept for bus stop poems.", "idea", "no_money", "Thermal paper and solar battery costs added up.", 20, "", 2, None, 4, 2, None, 1),
        (5, "Web-Based Bus Delay Haiku", "Browser version of Arjun's bus stop printer idea.", "code", "no_team", "Need someone who knows transit GTFS APIs.", 60, "", 3, 4, 4, 2, "remix", 0),
        (6, "Tiny Recipe Fraction Scaler", "Scale baking cups and grams with a slider.", "code", "no_time", "Fraction rounding for 1/3 cups still needs love.", 75, "", 1, None, 6, 1, None, 0),
        (7, "Isometric Bookstore Floorplan", "Hand-inked isometric sketch of a rainy-day bookshop.", "drawing", "got_stuck", "Couldn't solve the second-floor railing perspective.", 48, "", 3, None, 7, 3, None, 0),
        (8, "Silent Movie Subtitle Game", "Multiplayer party game for public-domain silent clips.", "idea", "no_team", "Needs a backend socket engineer and clip curator.", 15, "", 2, None, 8, 2, None, 0),
        (9, "Ambient Café Sound Mixer", "Three-slider lo-fi desk mixer: rain, espresso, pages.", "code", "no_money", "Web Audio works, licensing foley recordings cost too much.", 82, "", 1, None, 9, 1, None, 0),
        (10, "Origami Modular Lampshade", "Paper-folding pattern for a collapsible desk lampshade.", "other", "lost_interest", "Prototype collapsed twice under a warm bulb.", 35, "", 3, None, 10, 3, None, 0),
        (11, "Neighborhood Tool Library Map", "Directory for lending drills and ladders on your block.", "idea", "other", "Apartment HOA paused the bulletin board pilot.", 28, "", 1, None, 11, 1, None, 0),
        (12, "Retro Ticket Stub CSS Kit", "Stylesheet library for serrated-edge event tickets.", "code", "no_time", "Horizontal stub done; vertical pass half-coded.", 64, "", 2, None, 12, 2, None, 0),
        (13, "Solar E-Ink Desk Weather Station", "Low-power e-paper display showing local barometer trends.", "code", "no_money", "E-ink driver board fried during testing.", 45, "", 2, None, 13, 2, None, 0),
        (14, "Hand-Lettered Coffee Menu Zine", "Foldable 8-page risograph zine for pour-over ratios.", "drawing", "no_time", "Finished 5 spreads before work travel started.", 62, "", 3, None, 14, 3, None, 0),
        (15, "Offline Markdown Flashcard CLI", "Spaced-repetition study tool reading plain .md files.", "code", "got_stuck", "SM-2 scheduling edge cases broke unit tests.", 70, "", 1, None, 15, 1, None, 0),
        (16, "Bicycle Commute Rain Radar", "Minimalist widget warning 15 minutes before rain.", "idea", "no_team", "Need help with free radar tile caching.", 22, "", 2, None, 16, 2, None, 0),
        (17, "Mechanical Keyboard Switch Tester Case", "3D-printable 4x4 snap-fit housing for tactile switches.", "other", "lost_interest", "Printed v1, tolerances were 0.3mm too tight.", 50, "", 2, None, 17, 2, None, 0),
        (18, "Watercolor Subway Map Study", "Soft ink-and-wash reimagining of city transit lines.", "drawing", "no_time", "Only completed the downtown loop.", 40, "", 3, None, 18, 3, None, 0),
        (19, "Zero-Dependency CSV Diff Viewer", "Browser-only tool to compare two spreadsheets side-by-side.", "code", "got_stuck", "Large 50MB files froze the main thread.", 58, "", 1, None, 19, 1, None, 0),
        (20, "Community Seed Swap Postcards", "Printable postcard templates with QR care guides.", "other", "no_money", "Postage and cardstock printing quotes were high.", 33, "", 3, None, 20, 3, None, 0),
    ]
    conn.executemany(
        """INSERT INTO projects
           (id, title, description, category, reason, reason_story, progress, link, creator_id, parent_id, root_id, original_creator_id, remix_type, is_deleted)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        projects,
    )
    image_map = [
        (1, "assets/projects/project-1.jpg"),
        (2, "assets/projects/project-2.jpg"),
        (3, "assets/projects/project-3.jpg"),
        (5, "assets/projects/project-5.jpg"),
        (6, "assets/projects/project-6.jpg"),
        (7, "assets/projects/project-7.jpg"),
        (8, "assets/projects/project-8.jpg"),
        (9, "assets/projects/project-9.jpg"),
        (10, "assets/projects/project-7.jpg"),
        (11, "assets/projects/project-6.jpg"),
        (12, "assets/projects/project-12.jpg"),
        (13, "assets/projects/project-9.jpg"),
        (14, "assets/projects/project-3.jpg"),
        (15, "assets/projects/project-12.jpg"),
        (16, "assets/projects/project-5.jpg"),
        (17, "assets/projects/project-8.jpg"),
        (18, "assets/projects/project-7.jpg"),
        (19, "assets/projects/project-1.jpg"),
        (20, "assets/projects/project-2.jpg"),
    ]
    conn.executemany(
        "INSERT INTO project_images (project_id, url, position) VALUES (?, ?, 0)",
        image_map,
    )
    conn.execute(
        "INSERT INTO comments (project_id, author_id, text) VALUES (1, 2, 'Love the mood slider!')"
    )
    conn.commit()
    conn.close()
