// Jalankan: node tests/calc.test.mjs   (jawaban dihitung tangan)
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../banding.html',import.meta.url),'utf8');
const core=html.split('//<core>')[1].split('//</core>')[0];
const {calc,need,resolve,PACKAGES,defaults}=new Function(core+';return {calc,need,resolve,PACKAGES,defaults}')();
const get=(v,n)=>resolve(PACKAGES.find(p=>p.v===v&&p.n===n));
const near=(a,b,m)=>assert.ok(Math.abs(a-b)<1e-6,`${m}: ${a} != ${b}`);
const c=defaults();   // 500 tamu, 65% di hari teramai, katering 35rb, tenda 1,5 jt

// Kebutuhan, 500 tamu 2 hari: hari teramai 325 ; kursi 35% -> 114 ; meja 114/8 -> 15 ; blower -> 2 ; tenda 325/80 -> 5
assert.deepEqual(need(c),{kursi:114,meja:15,blower:2,tenda:5});
// 1000 tamu 1 hari: kursi 350 ; meja 44 ; blower 6 ; tenda 13
assert.deepEqual(need({...c,g:1000,a:{...c.a,dayshare:100}}),{kursi:350,meja:44,blower:6,tenda:13});

// Mami Ekonomis Bijaksana: porsi kurang 50 x 35rb = 1,75
// kurang 39 kursi (0,975) + 5 meja (0,6) + 1 tenda (1,5) + MC 2,5 = 5,575
// sub 46+1,75+5,575+4,5 = 57,825 ; total x1,1 = 63,6075
let r=calc(get('Mami','Ekonomis Bijaksana'),c);
near(r.food,1.75,'food');near(r.gap,5.575,'gap');near(r.total,63.6075,'total Mami');
assert.deepEqual(r.short,{kursi:39,meja:5,blower:0,tenda:1});assert.deepEqual(r.miss,['MC']);
// Masak sendiri: kekurangan porsi Mami tetap ditambah ke vendor, tanpa biaya tetap masak
near(calc(get('Mami','Ekonomis Bijaksana'),{...c,mode:'masak'}).food,1.75,'Mami masak');

// PM Silver dengan promo: 20-5=15 ; katering 550 x 35rb = 19,25
// kurang 64 kursi (1,6) + 7 meja (0,84) + 2 blower (0,7) + 1 tenda (1,5) + foto/video/MC 10,5 = 15,14
// sub 15+19,25+15,14+4,5 = 53,89 ; total 59,279 ; tanpa promo +5,5 = 64,779
r=calc(get('PM Wedding','Silver'),c);
near(r.eff,15,'promo');near(r.total,59.279,'total PM');
near(calc(get('PM Wedding','Silver'),{...c,promo:false}).total,64.779,'tanpa promo');

// Mami Diamond, 100 tamu, tanpa syarat: tidak ada kekurangan -> (88,5+4,5)*1,1 = 102,3
r=calc(get('Mami','Elegan Diamond'),{...c,g:100,req:{}});
near(r.gap,0,'gap nol');near(r.food,0,'food nol');near(r.total,102.3,'total Diamond');

// Masak sendiri, Limpapeh Story, 550 porsi: bahan 21.980/porsi -> 12,089 ; biaya lain 5,5 -> 17,589
// tambal: 34 kursi 0,85 + 7 meja 0,84 + 2 blower 0,7 + 1 tenda 1,5 + foto/video/MC 10,5 = 14,39
// sub 11,5+17,589+14,39+4,5 = 47,979 ; total 52,7769
r=calc(get('Limpapeh','Story'),{...c,mode:'masak'});
near(r.food,17.589,'masak food');near(r.total,52.7769,'total masak');

// Sawah Solok Puloza: tanpa alat prasmanan (+1,5)
// tambal: 39 kursi 0,975 + 5 meja 0,6 + 1 tenda 1,5 + foto/video/MC 10,5 + alat 1,5 = 15,075
// sub 25+19,25+15,075+4,5 = 63,825 ; total 70,2075
r=calc(get('Sawah Solok','Puloza'),c);
near(r.total,70.2075,'total Sawah');assert.ok(r.miss.includes('Alat prasmanan'));
// Putri Wedding Paket 25, promo jadi 22 ; katering 19,25
// kurang 39 kursi (0,975) + foto/video/MC 10,5 = 11,475 ; sub 22+19,25+11,475+4,5 = 57,225 ; total 62,9475
r=calc(get('Putri Wedding','Paket 25'),c);
near(r.eff,22,'promo Putri');near(r.total,62.9475,'total Putri');
assert.equal(PACKAGES.length,31);
console.log('10 kasus lulus');
