const test = require('node:test');
const assert = require('node:assert/strict');
const { code, complement, transcribeTemplate, transcribe, translate, missions, reverseDesign } = require('../engine.js');

test('standard genetic code: all 64 codons, 20 amino acids and three stops', () => {
  assert.equal(Object.keys(code).length, 64);
  assert.equal(new Set(Object.values(code).filter(a => a !== '*')).size, 20);
  assert.deepEqual(Object.keys(code).filter(c => code[c] === '*').sort(), ['UAA','UAG','UGA']);
  // Independently expressed by amino acid rather than by codon-table order.
  const groups = {
    F:'UUU UUC',L:'UUA UUG CUU CUC CUA CUG',I:'AUU AUC AUA',M:'AUG',
    V:'GUU GUC GUA GUG',S:'UCU UCC UCA UCG AGU AGC',P:'CCU CCC CCA CCG',
    T:'ACU ACC ACA ACG',A:'GCU GCC GCA GCG',Y:'UAU UAC',H:'CAU CAC',
    Q:'CAA CAG',N:'AAU AAC',K:'AAA AAG',D:'GAU GAC',E:'GAA GAG',
    C:'UGU UGC',W:'UGG',R:'CGU CGC CGA CGG AGA AGG',G:'GGU GGC GGA GGG',
    '*':'UAA UAG UGA'
  };
  for (const [aa, codons] of Object.entries(groups))
    for (const codon of codons.split(' ')) assert.equal(code[codon], aa, codon);
});

test('complementarity and transcription from the template strand', () => {
  assert.equal(complement('AGTC'), 'TCAG');
  assert.equal(complement(complement('ATGTAAGCT')), 'ATGTAAGCT');
  assert.equal(transcribeTemplate('TACATTCGA'), 'AUGUAAGCU');
  assert.equal(transcribe('ATGTAAGCT'), 'AUGUAAGCU');
});

const correct = ['ATGGCT','CCTGAACGT','ATGGCTGGTCTG','AAATTCCCAGAT','ATGGCTGGTCTG','AAATTCCCAGAT'];
for (const [i, mission] of missions.entries()) test('mission ' + (i+1) + ' reference sequence meets target', () => {
  const rna = transcribe(correct[i]);
  assert.equal(mission.type === 'rna' ? rna : translate(rna), mission.target);
  if (mission.start) assert.notEqual(translate(transcribe(mission.start)), mission.target);
});

test('synonymous codons preserve peptide identity; mutations change peptide', () => {
  assert.equal(translate(transcribe('ATGGCCGGACTA')), 'MAGL');
  assert.equal(translate(transcribe('AAGTTTCCGGAC')), 'KFPD');
  assert.equal(translate(transcribe('ATGGTAGGTCTG')), 'MVGL');
  assert.equal(translate(transcribe('AAATTCCCAGAA')), 'KFPE');
});

for (const stop of ['UAA','UAG','UGA']) test(stop + ' stops translation anywhere in fragment', () => {
  assert.equal(translate(stop+'AUG'), '');
  assert.equal(translate('AUG'+stop+'GCU'), 'M');
  assert.equal(translate('AUGGCU'+stop), 'MA');
});

test('fragment model does not require AUG; incomplete triplets are not decoded', () => {
  assert.equal(translate('AAAUUCCCCGAU'), 'KFPD');
  assert.equal(translate('AUGGC'), 'M');
  assert.equal(translate(''), '');
});

test('reverse design lists only coding DNA triplets for each amino acid', () => {
  const aminoAcids = 'ACDEFGHIKLMNPQRSTVWY';
  const options = reverseDesign(aminoAcids);
  assert.equal(options.length, aminoAcids.length);
  for (const [i, choices] of options.entries()) {
    assert.ok(choices.length > 0);
    assert.equal(choices.length, Object.values(code).filter(aa => aa === aminoAcids[i]).length);
    for (const c of choices) {
      assert.match(c, /^[ACGT]{3}$/);
      assert.equal(translate(transcribe(c)), aminoAcids[i]);
    }
  }
});
