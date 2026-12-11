import json
import csv
from pathlib import Path
import numpy as np
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score, confusion_matrix

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
CATEGORIES = ['dark', 'milk', 'nuts', 'gift']
WEIGHTS = [1, 2, 4, 5, 8]
rng = np.random.default_rng(42)
X, y = [], []
for _ in range(2400):
    preference = rng.dirichlet([0.65] * 4)
    scores = np.zeros(4)
    for _ in range(int(rng.integers(5, 31))):
        category = rng.choice(4, p=preference)
        weight = rng.choice(WEIGHTS, p=[.48, .20, .14, .12, .06])
        age = rng.uniform(0, 60)
        scores[category] += weight * 2 ** (-age / 14)
    X.append((scores / scores.sum()).tolist())
    y.append(CATEGORIES[rng.choice(4, p=preference)])

with (HERE / 'behavior_samples.csv').open('w', newline='', encoding='utf-8') as file:
    writer = csv.writer(file)
    writer.writerow(CATEGORIES + ['next_category'])
    writer.writerows([features + [label] for features, label in zip(X, y)])

x_train, x_test, y_train, y_test = train_test_split(X, y, test_size=.2, random_state=42, stratify=y)
model = DecisionTreeClassifier(criterion='gini', max_depth=5, min_samples_leaf=35, random_state=42)
model.fit(x_train, y_train)
predictions = model.predict(x_test)
# The test split remains held out; the exported model is the evaluated model.
report = {'source': 'synthetic independent simulated histories and next interactions', 'train': len(x_train), 'test': len(x_test), 'accuracy': accuracy_score(y_test, predictions), 'macro_f1': f1_score(y_test, predictions, average='macro'), 'classes': model.classes_.tolist(), 'confusion_matrix': confusion_matrix(y_test, predictions, labels=model.classes_).tolist(), 'dominant_category_baseline_accuracy': accuracy_score(y_test, [CATEGORIES[int(np.argmax(x))] for x in x_test]), 'depth': model.get_depth(), 'nodes': model.tree_.node_count}
(HERE / 'report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
(HERE / 'tree.txt').write_text(export_text(model, feature_names=CATEGORIES), encoding='utf-8')
tree = model.tree_
nodes = []
for i in range(tree.node_count):
    if tree.children_left[i] == -1:
        values = tree.value[i][0]
        nodes.append({'probabilities': (values / values.sum()).tolist()})
    else:
        nodes.append({'feature': int(tree.feature[i]), 'threshold': float(tree.threshold[i]), 'left': int(tree.children_left[i]), 'right': int(tree.children_right[i])})
(ROOT / 'src/models/behaviorTree.json').write_text(json.dumps({'features': CATEGORIES, 'classes': model.classes_.tolist(), 'nodes': nodes}, separators=(',', ':')), encoding='utf-8')
(HERE / 'parity.json').write_text(json.dumps([{'features': x, 'probabilities': p.tolist()} for x, p in zip(x_test, model.predict_proba(x_test))]), encoding='utf-8')
print(json.dumps(report, indent=2))
