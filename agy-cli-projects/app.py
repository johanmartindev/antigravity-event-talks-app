import os
import urllib.request
import xml.etree.ElementTree as ET
from bs4 import BeautifulSoup
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

# In-memory cache for release notes
_cached_notes = None

def fetch_and_parse_release_notes():
    global _cached_notes
    url = 'https://docs.cloud.google.com/feeds/bigquery-release-notes.xml'
    
    try:
        # User-agent header to mimic a standard browser request
        req = urllib.request.Request(
            url, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            xml_data = response.read()
            
        root = ET.fromstring(xml_data)
        namespaces = {'atom': 'http://www.w3.org/2005/Atom'}
        
        entries = []
        for entry in root.findall('atom:entry', namespaces):
            title = entry.find('atom:title', namespaces).text
            updated = entry.find('atom:updated', namespaces).text
            
            link_elem = entry.find("atom:link[@rel='alternate']", namespaces)
            link = link_elem.attrib['href'] if link_elem is not None else ''
            
            content_elem = entry.find('atom:content', namespaces)
            content_html = content_elem.text if content_elem is not None else ''
            
            # Parse HTML content to separate multiple updates per date by their h3 header
            soup = BeautifulSoup(content_html, 'html.parser')
            updates = []
            current_type = "Update"
            current_content = []
            
            for child in soup.children:
                if child.name == 'h3':
                    if current_content:
                        updates.append({
                            "type": current_type,
                            "description": "".join(str(c) for c in current_content).strip()
                        })
                        current_content = []
                    current_type = child.get_text().strip()
                elif child.name is not None:
                    current_content.append(child)
                    
            if current_content or current_type:
                updates.append({
                    "type": current_type,
                    "description": "".join(str(c) for c in current_content).strip()
                })
                
            entries.append({
                "date": title,
                "updated": updated,
                "link": link,
                "updates": updates
            })
            
        _cached_notes = entries
        return entries, None
    except Exception as e:
        return _cached_notes if _cached_notes else [], str(e)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/release-notes')
def get_release_notes():
    force_refresh = request.args.get('refresh', 'false').lower() == 'true'
    global _cached_notes
    
    if _cached_notes is None or force_refresh:
        notes, error = fetch_and_parse_release_notes()
        if error and not notes:
            return jsonify({"error": f"Failed to fetch release notes: {error}"}), 500
        return jsonify({"notes": notes, "error": error})
    
    return jsonify({"notes": _cached_notes, "error": None})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
