// MedVille World 3.0 — Phase 3 Task 3: Medical Roots & Affixes Interactive Database
// Preserves all 10 existing roots/affixes with etymology, combining-form notes & 4 interactive practice modes.

window.MEDVILLE_ROOTS_DATA = {
  roots: [
    { id: 'root-cardio', part: 'CARDIO-', kind: 'combining-form', meaning: 'heart', zh: '心脏', origin: 'Greek (kardia)', explanation: 'Combining vowel -o- drops before a vowel-starting suffix (e.g., card + -itis = carditis).', color: '#3D9DA5', examples: ['Cardiology', 'Cardiomyopathy', 'Cardiovascular', 'Myocardium'], linkedVocabIds: ['med-myocardium', 'med-cardiac-output', 'med-tachycardia'] },
    { id: 'root-neuro', part: 'NEURO-', kind: 'combining-form', meaning: 'nerve / nervous system', zh: '神经', origin: 'Greek (neuron)', explanation: 'Used across neurology and neurosurgery to describe nerves and neural tissue.', color: '#17394B', examples: ['Neurology', 'Neuropathy', 'Neuralgia', 'Neuroimaging'], linkedVocabIds: ['med-dizziness', 'med-vertigo'] },
    { id: 'root-hepato', part: 'HEPATO-', kind: 'combining-form', meaning: 'liver', zh: '肝脏', origin: 'Greek (hepar / hepat-)', explanation: 'Drops -o- before vowel-initial suffixes such as -itis (hepatitis).', color: '#4A7C7E', examples: ['Hepatology', 'Hepatitis', 'Hepatomegaly', 'Hepatotoxicity'], linkedVocabIds: [] },
    { id: 'root-nephro', part: 'NEPHRO-', kind: 'combining-form', meaning: 'kidney', zh: '肾脏', origin: 'Greek (nephros)', explanation: 'Common in renal pathology and procedures (nephritis, nephrectomy).', color: '#2F6F7E', examples: ['Nephrology', 'Nephritis', 'Nephrolithiasis', 'Nephrectomy'], linkedVocabIds: ['med-hematuria'] },
    { id: 'root-itis', part: '-ITIS', kind: 'suffix', meaning: 'inflammation', zh: '炎症', origin: 'Greek (-itis)', explanation: 'Attaches to anatomical roots to indicate inflammation or infection.', color: '#B85C5C', examples: ['Gastritis', 'Appendicitis', 'Otitis media', 'Hepatitis'], linkedVocabIds: ['med-otitis-media'] },
    { id: 'root-ectomy', part: '-ECTOMY', kind: 'suffix', meaning: 'surgical removal', zh: '切除术', origin: 'Greek (ektome)', explanation: 'Combines ek- (out) + tome (cutting) to denote excision of a structure.', color: '#5A6E82', examples: ['Appendectomy', 'Cholecystectomy', 'Tonsillectomy', 'Nephrectomy'], linkedVocabIds: [] },
    { id: 'root-ology', part: '-OLOGY', kind: 'suffix', meaning: 'study of / specialty', zh: '学科 / 研究', origin: 'Greek (-logia)', explanation: 'Names clinical specialties and basic medical sciences.', color: '#3D9DA5', examples: ['Pathology', 'Cardiology', 'Radiology', 'Pharmacology'], linkedVocabIds: [] },
    { id: 'root-hyper', part: 'HYPER-', kind: 'prefix', meaning: 'excessive / high', zh: '过高 / 过多', origin: 'Greek (hyper)', explanation: 'Contrasts directly with hypo- (low/deficient).', color: '#C47D3E', examples: ['Hypertension', 'Hyperglycemia', 'Hyperkalemia', 'Hyperthyroidism'], linkedVocabIds: ['med-hypertension'] },
    { id: 'root-hypo', part: 'HYPO-', kind: 'prefix', meaning: 'deficient / low', zh: '偏低 / 不足', origin: 'Greek (hypo)', explanation: 'Denotes below-normal levels or underactivity.', color: '#4E7AA6', examples: ['Hypotension', 'Hypoxia', 'Hypoglycemia', 'Hypothermia'], linkedVocabIds: ['med-hypotension', 'med-hypoxia'] },
    { id: 'root-algia', part: '-ALGIA', kind: 'suffix', meaning: 'pain', zh: '疼痛', origin: 'Greek (algos)', explanation: 'Forms symptom terms describing localized pain without specifying cause.', color: '#9E5B6B', examples: ['Neuralgia', 'Myalgia', 'Arthralgia', 'Cephalalgia'], linkedVocabIds: ['med-chest-pain', 'med-abdominal-pain'] }
  ],

  // 4 Interactive Practice Modes
  exercises: [
    {
      mode: 'recognition',
      modeLabel: '1. Root Recognition',
      rootId: 'root-itis',
      q: 'Which suffix indicates “inflammation” in “Otitis Media”?',
      opts: ['-itis', '-ectomy', '-algia', '-ology'],
      ans: 0,
      exp: '-itis means inflammation (ot- ear + -itis inflammation).'
    },
    {
      mode: 'decomposition',
      modeLabel: '2. Word Decomposition',
      rootId: 'root-hyper',
      q: 'How is “Hypertension” decomposed morphologically?',
      opts: ['hyper- (high) + tension (pressure)', 'hypo- (low) + tension (pressure)', 'hyper- (fast) + -itis (inflammation)'],
      ans: 0,
      exp: 'hyper- denotes excessive/elevated; tension denotes arterial pressure.'
    },
    {
      mode: 'prediction',
      modeLabel: '3. Meaning Prediction',
      rootId: 'root-nephro',
      q: 'Using root clues, what does “Nephrectomy” most likely mean?',
      opts: ['Surgical removal of a kidney', 'Inflammation of the liver', 'Pain along a nerve'],
      ans: 0,
      exp: 'nephr/o (kidney) + -ectomy (surgical removal) = removal of a kidney.'
    },
    {
      mode: 'formation',
      modeLabel: '4. Word Formation',
      rootId: 'root-hypo',
      q: 'Which prefix + root best forms “low oxygen in body tissues”?',
      opts: ['hypo- + ox- + -ia (Hypoxia)', 'hyper- + ox- + -ia', 'cardio- + -algia'],
      ans: 0,
      exp: 'hypo- (low/deficient) + ox- (oxygen) + -ia (condition) = Hypoxia.'
    },
    {
      mode: 'recognition',
      modeLabel: '1. Root Recognition',
      rootId: 'root-cardio',
      q: 'Which combining form refers to the heart in “Myocardium”?',
      opts: ['cardi-', 'hepat-', 'nephr-', 'neur-'],
      ans: 0,
      exp: 'myo- (muscle) + cardi- (heart) = myocardium (heart muscle layer).'
    },
    {
      mode: 'prediction',
      modeLabel: '3. Meaning Prediction',
      rootId: 'root-algia',
      q: 'What does “Neuralgia” mean?',
      opts: ['Pain along a nerve', 'Study of nerves', 'Surgical removal of a nerve'],
      ans: 0,
      exp: 'neur- (nerve) + -algia (pain) = nerve pain.'
    }
  ]
};
