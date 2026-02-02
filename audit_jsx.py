import os
import re

def check_balance(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Remove self-closing views first e.g. <View ... />
    self_closing_views = len(re.findall(r'<View[^>]*/>', content))
    
    # Count normal opening <View
    opening_views = len(re.findall(r'<View(?![^>]*/>)', content))
    
    # Count normal closing </View
    closing_views = len(re.findall(r'</View>', content))
    
    # Similar for ScrollView
    opening_scrolls = len(re.findall(r'<ScrollView(?![^>]*/>)', content))
    closing_scrolls = len(re.findall(r'</ScrollView>', content))
    
    return {
        "file": os.path.basename(file_path),
        "View": (opening_views, closing_views),
        "ScrollView": (opening_scrolls, closing_scrolls),
        "SelfClosing": self_closing_views
    }

base_dir = r"c:\Users\medvo\Desktop\MOBILE APP\app"
results = []
for root, dirs, files in os.walk(base_dir):
    for file in files:
        if file.endswith(".tsx"):
            results.append(check_balance(os.path.join(root, file)))

for res in results:
    if res["View"][0] != res["View"][1] or res["ScrollView"][0] != res["ScrollView"][1]:
        print(f"UNBALANCED: {res['file']} - View: {res['View']}, ScrollView: {res['ScrollView']}")
    else:
        print(f"OK: {res['file']}")
