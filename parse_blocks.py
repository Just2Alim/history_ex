import json

def parse_txt_to_js(txt_file, js_file):
    with open(txt_file, 'r', encoding='utf-8') as f:
        lines = f.readlines()
        
    questions = []
    current_block = 0
    current_q = None
    
    for line in lines:
        line = line.strip()
        if not line:
            continue
            
        if line.startswith('Блок '):
            # Parse block number
            # e.g., Блок 1. Древний мир и Средневековье
            try:
                current_block = int(line.split('Блок ')[1].split('.')[0])
            except ValueError:
                pass
            continue
            
        if line.startswith('Главная мысль:'):
            if current_q:
                current_q['answer'] = line.split('Главная мысль:', 1)[1].strip()
            continue
            
        if line.startswith('Что писать:'):
            if current_q:
                current_q['explanation'] = line.split('Что писать:', 1)[1].strip()
            continue
            
        if line.startswith('Ключевые слова:'):
            if current_q:
                current_q['association'] = line.split('Ключевые слова:', 1)[1].strip()
            continue
            
        # Maybe a new question line? It should start with a number.
        if line[0].isdigit():
            # If we had a current question, let's append it
            if current_q and 'answer' in current_q and 'association' in current_q:
                questions.append(current_q)
            
            # The line could be "8-9. Title" or "11 и 16. Title"
            # Let's extract the first number as the primary number or just assign a sequential id
            # Since some questions cover multiple numbers, let's assign num based on the first digit found
            parts = line.split('.', 1)
            if len(parts) == 2:
                num_str = parts[0]
                title = parts[1].strip()
                
                # Extract the very first number from num_str
                first_num = ""
                for char in num_str:
                    if char.isdigit():
                        first_num += char
                    elif first_num:
                        break
                
                if first_num:
                    q_num = int(first_num)
                    
                    current_q = {
                        "id": f"b{current_block}q{q_num}",
                        "block": current_block,
                        "num": q_num,
                        "title": line, # Store the whole title including numbers just in case, or just the title text
                        "answer": "",
                        "explanation": "",
                        "association": ""
                    }
                    current_q["title"] = title
            continue
            
        # Any other line could be continuation of explanation or association
        # In this txt, sometimes "Что писать:" explanation takes multiple lines?
        # Actually in the original file, it was all single line for "Что писать", except maybe there are newlines.
        # But looking at the file, it's mostly single lines.
        # Let's just ignore other lines like "Самые важные даты для быстрого запоминания"
        
    if current_q and 'answer' in current_q and 'association' in current_q:
        questions.append(current_q)
        
    with open(js_file, 'w', encoding='utf-8') as f:
        f.write('window.ALL_QUESTIONS=[\n')
        for q in questions:
            f.write(json.dumps(q, ensure_ascii=False) + ',\n')
        f.write('];\n')

parse_txt_to_js('block1.txt', 'data.js')
