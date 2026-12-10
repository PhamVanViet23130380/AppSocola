import csv
import json
from pathlib import Path
import numpy as np
import sklearn
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import FeatureUnion
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
from create_dataset import normalize

ROOT = Path(__file__).resolve().parent
MODEL = ROOT.parent / 'src' / 'models' / 'chatbot.json'


def train():
    with (ROOT / 'chatbot_data.csv').open(encoding='utf-8-sig', newline='') as file:
        rows = list(csv.DictReader(file))
    groups = {}
    for row in rows:
        groups.setdefault(row['group'], set()).add(row['split'])
    assert all(len(splits) == 1 for splits in groups.values())
    assert len({normalize(row['text']) for row in rows}) == len(rows)
    splits = {name: [row for row in rows if row['split'] == name] for name in ['train', 'validation', 'test']}
    train_rows = splits['train']
    val = splits['validation']
    train_text = [row['text'] for row in train_rows]
    train_labels = [row['intent'] for row in train_rows]
    val_text = [row['text'] for row in val]
    val_labels = [row['intent'] for row in val]
    variants = []
    best = None
    for use_chars in [False, True]:
        word = TfidfVectorizer(preprocessor=normalize, token_pattern=r'[a-z0-9]+', ngram_range=(1, 2), norm='l2')
        char = TfidfVectorizer(preprocessor=normalize, analyzer='char', ngram_range=(3, 5), min_df=3, norm='l2')
        vectorizer = FeatureUnion([('word', word), ('char', char)]) if use_chars else word
        x = vectorizer.fit_transform(train_text)
        vx = vectorizer.transform(val_text)
        for c in [1, 4, 10]:
            model = LogisticRegression(C=c, max_iter=1500, random_state=42)
            model.fit(x, train_labels)
            pred = model.predict(vx)
            score = f1_score(val_labels, pred, average='macro')
            variants.append({'char_ngrams': use_chars, 'C': c, 'validation_macro_f1': score, 'validation_accuracy': accuracy_score(val_labels, pred)})
            if best is None or score > best[0]:
                best = (score, vectorizer, model, use_chars, c)
    _, vectorizer, model, use_chars, c = best
    val_x = vectorizer.transform([row['text'] for row in val])
    val_probs = model.predict_proba(val_x)
    val_labels = np.array([row['intent'] for row in val])
    val_pred = model.classes_[val_probs.argmax(axis=1)]
    val_conf = val_probs.max(axis=1)
    candidates = []
    for threshold in [0.35, 0.40, 0.45, 0.50, 0.55, 0.60, 0.65, 0.70]:
        accepted = (val_conf >= threshold) & (val_pred != 'OUT_OF_SCOPE') & (val_x.getnnz(axis=1) > 0)
        correct = accepted & (val_pred == val_labels)
        candidates.append({'threshold': threshold, 'coverage': float(accepted.mean()), 'precision': float(correct.sum() / max(accepted.sum(), 1)), 'correct_coverage': float(correct.sum() / max((val_labels != 'OUT_OF_SCOPE').sum(), 1))})
    feasible = [c for c in candidates if c['precision'] >= 0.90 and c['threshold'] >= 0.45]
    chosen = max(feasible, key=lambda c: c['correct_coverage']) if feasible else max(candidates, key=lambda c: c['precision'] * c['correct_coverage'])
    threshold = chosen['threshold']
    report = {'source': 'Synthetic template-based data; not real customer messages', 'sklearn_version': sklearn.__version__, 'split': {k: len(v) for k,v in splits.items()}, 'features': model.coef_.shape[1], 'threshold': threshold, 'validation_thresholds': candidates, 'validation_model_selection': variants, 'selected_C': c, 'char_ngrams': use_chars}
    for name in ['validation', 'test']:
        data = splits[name]
        xx = vectorizer.transform([row['text'] for row in data])
        yy = np.array([row['intent'] for row in data])
        pp = model.predict_proba(xx)
        pred = model.classes_[pp.argmax(axis=1)]
        accepted = (pp.max(axis=1) >= threshold) & (pred != 'OUT_OF_SCOPE') & (xx.getnnz(axis=1) > 0)
        report[name] = {'accuracy': accuracy_score(yy, pred), 'macro_f1': f1_score(yy, pred, average='macro'), 'accepted': int(accepted.sum()), 'accepted_accuracy': float(((pred == yy) & accepted).sum() / max(accepted.sum(),1)), 'classification_report': classification_report(yy, pred, output_dict=True, zero_division=0), 'confusion_matrix': confusion_matrix(yy, pred, labels=model.classes_).tolist()}
    parts = vectorizer.transformer_list if use_chars else [('word', vectorizer)]
    export = {'version': 2, 'classes': model.classes_.tolist(), 'vectorizers': [{'kind': kind, 'vocabulary': v.vocabulary_, 'idf': v.idf_.tolist()} for kind, v in parts], 'coefficients': model.coef_.tolist(), 'intercept': model.intercept_.tolist(), 'threshold': threshold}
    MODEL.parent.mkdir(parents=True, exist_ok=True)
    MODEL.write_text(json.dumps(export, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    report['classes'] = model.classes_.tolist()
    (ROOT / 'training_report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    samples = [row['text'] for row in splits['test']] + ['socola đen 70% giá bao nhiêu?', 'co bao nhieu cacao trong socola sua?', '🦄✨']
    probabilities = model.predict_proba(vectorizer.transform(samples))
    (ROOT / 'parity_samples.json').write_text(json.dumps([{'text': text, 'intent': model.classes_[p.argmax()], 'confidence': float(p.max())} for text,p in zip(samples,probabilities)], ensure_ascii=False), encoding='utf-8')
    print(json.dumps({k: {a:b for a,b in report[k].items() if a not in ['classification_report','confusion_matrix']} for k in ['validation','test']}, indent=2))
    print('Threshold:', threshold, '| Features:', report['features'])


if __name__ == '__main__':
    train()
