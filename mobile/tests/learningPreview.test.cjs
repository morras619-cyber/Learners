const test=require('node:test');const assert=require('node:assert/strict');const {previewSubjects}=require('../learningPreview.cjs');
test('Grade 6 visual fixture has unique codes and bilingual labels',()=>{const rows=previewSubjects(6);assert.equal(rows.length,7);assert.equal(new Set(rows.map(x=>x.code)).size,7);assert.ok(rows.every(x=>x.names.length===2&&x.names.every(Boolean)))});
test('does not invent curriculum for other grades',()=>{for(const grade of [1,2,3,4,5,7])assert.deepEqual(previewSubjects(grade),[])});
