A='african';C='caucasian';S='asian'
M=dict(logo=[(.49,.095,.63,.245)],clone=(0,.145)); L=dict(logo=[(.70,.14,.88,.325)],clone=(-.19,0))
SK=dict(nosock=1)
CAST={
'm1':dict(g='male',race={A:1},tone=.62,skin=(104,72,54),clo='male_casualsuit04',**M,shoe='shoes05',hair='short04',brow='eyebrow009',mus=.45,wt=.46,ht=-.15),
'm2':dict(g='male',race={A:.4,C:.35,S:.25},tone=.33,skin=(162,118,88),sk='2',clo='male_casualsuit04',**M,shorts=1,shoe='shoes06',hair='short01',brow='eyebrow011',mus=.5,wt=.5),
'm3':dict(g='male',race={C:1},tone=.0,skin=(206,164,138),old=.4,clo='male_casualsuit01',shoe='shoes01',hair='short02',brow='eyebrow011',mus=.4,wt=.62,ht=.05,eye='blue'),
'm4':dict(g='male',race={S:.35,C:.5,A:.15},tone=.42,skin=(146,106,78),clo='male_casualsuit02',**M,shoe='shoes04',hair='short02',brow='eyebrow009',mus=.38,wt=.5),
'm5':dict(g='male',race={A:.95,C:.05},tone=.7,skin=(88,62,48),old=.35,clo='male_casualsuit05',shoe='shoes03',wrap='cap',brow='eyebrow009',mus=.5,wt=.56),
'm6':dict(g='male',race={C:.8,A:.2},tone=.1,skin=(204,162,134),old=.8,clo='male_casualsuit04',**M,shorts=1,shoe='shoes05',hair='short02',brow='eyebrow011',mus=.35,wt=.68),
'f1':dict(g='female',race={A:.35,C:.4,S:.25},tone=.3,skin=(176,130,100),clo='female_casualsuit01',**L,shoe='shoes06',hair='long01',brow='eyebrow010',mus=.45,wt=.5),
'f2':dict(g='female',race={A:1},tone=.62,skin=(112,78,58),clo='female_sportsuit01',smile=.7,shoe='shoes05',hair='afro01',brow='eyebrow010',mus=.55,wt=.48,ht=-.1),
'f3':dict(g='female',race={C:1},tone=.0,skin=(214,172,148),clo='female_casualsuit02',**L,shoe='shoes05',hair='ponytail01',brow='eyebrow010',mus=.5,wt=.46,ht=.1,eye='green',nosock=1),
'f4':dict(g='female',race={A:.9,C:.1},tone=.7,skin=(98,68,52),old=.35,clo='female_casualsuit01',**L,shoe='shoes06',hair='braid01',brow='eyebrow010',mus=.45,wt=.66),
'f5':dict(g='female',race={S:.45,A:.25,C:.3},tone=.26,skin=(182,138,106),clo='male_casualsuit02',**M,shoe='shoes03',wrap='scarf',brow='eyebrow010',mus=.4,wt=.52),
'f6':dict(g='female',race={C:.55,S:.35,A:.1},tone=.4,skin=(160,116,86),old=.3,clo='female_elegantsuit01',shoe='shoes03',hair='bob01',brow='eyebrow010',mus=.45,wt=.5,nosock=1),
}
# People in worn, cheap clothes, for city/who.js: faded, stained, a size too big, never quite matching. They are numbers 40 and up
# in the game. who: group and sex, in the order of CITY.who. dyes: tops, bottoms, shoes and what is on the head. show: colours for look.py
W=dict(a=[0x8d857a,0x6f7276,0x7c6a5e,0x5c6470,0x6b5f66,0x77806f,0x54524f,0x8a6a5c,0x9a8d84],b=[0x6a7078,0x5b5f63,0x6e675c,0x4c5057,0x77715f],s=[0xffffff,0xe0d8cc,0xb8b0a6])
WORN={
'w1':dict(who=(0,'m'),g='male',race={A:1},tone=.66,skin=(92,62,46),clo='male_casualsuit02',**M,loose=(.16,.20),shoe='shoes02',wrap='hood',brow='eyebrow009',mus=.45,wt=.40,ht=-.05,smile=.1,
 worn=dict(seed=11,hoodie='plain',stains=3),dyes=[[0x5c6470,0x54524f,0x6f7276,0x6b5f66,0x4c5548,0x7c5a50],W['b'],W['s'],[0xffffff]],show={1:0x5c6470,2:0x6e675c}),
'w2':dict(who=(0,'m'),g='male',race={A:.95,C:.05},tone=.70,skin=(84,56,42),old=.3,clo='male_casualsuit06',plain=1,loose=(.22,.24),shoe='shoes02',wrap='beanie',brow='eyebrow009',mus=.42,wt=.38,smile=.15,
 worn=dict(seed=23,print='stripes',ink=(.72,.76,.86),stains=4,hem=.5),dyes=[W['a']+[0xb8ada0,0xc2b8aa],W['b'],W['s'],[0x3a3f48,0x54443c,0x2c2e30,0x5a6050,0x7a4038]],show={1:0xb8ada0,2:0x5b5f63,6:0x3a3f48}),
'w3':dict(who=(1,'m'),g='male',race={A:.35,C:.45,S:.2},tone=.45,skin=(140,98,72),old=.55,clo='male_casualsuit05',loose=(.10,.18),shoe='shoes02',wrap='cap',brow='eyebrow009',mus=.38,wt=.36,smile=.1,
 worn=dict(seed=37,stains=3,cuff=.45),dyes=[[0x8a8272,0x6f7276,0x7c6a5e,0x5f6654,0x5c6470],W['b'],W['s'],[0x2d3a52,0x54524f,0x6d4038,0x4e5f4c]],show={1:0x7c6a5e,2:0x5b5f63,6:0x2d3a52}),
'w4':dict(who=(1,'m'),g='male',race={A:.35,C:.4,S:.25},tone=.36,skin=(158,114,84),clo='male_casualsuit02',**M,loose=(.15,.22),shoe='shoes02',hair='short01',wrap='hooddown',brow='eyebrow011',mus=.42,wt=.40,ht=.05,smile=.15,
 worn=dict(seed=41,hoodie='zip',stains=3),dyes=[[0x6f7276,0x7a4a44,0x5c6470,0x77806f,0x54524f,0x86796a],W['b'],W['s'],[0xffffff]],show={1:0x7a4a44,2:0x6a7078}),
'w5':dict(who=(0,'f'),g='female',race={A:1},tone=.64,skin=(104,72,54),old=.4,clo='female_elegantsuit01',loose=(.14,.16),shoe='shoes04',wrap='doek',brow='eyebrow010',mus=.42,wt=.62,nosock=1,smile=.25,
 worn=dict(seed=53,stains=2,hem=.15,fade=.5),dyes=[[0x9a7a70,0x8d857a,0x6b7a86,0x7d8b78,0xa08a62],[0x5b5f63,0x6e5a50,0x4c5057,0x5a6050],[0x8a7a6c,0x5c524a],[0x7a3f3a,0x3c5a66,0x6b4c5b,0x9a7b3c,0x4a5a48]],show={1:0x9a7a70,2:0x5b5f63,3:0x8a7a6c,6:0x7a3f3a}),
'w6':dict(who=(1,'f'),g='female',race={A:.35,C:.4,S:.25},tone=.38,skin=(156,112,82),old=.3,clo='female_casualsuit01',**L,loose=(.13,.12),shoe='shoes02',hair='ponytail01',brow='eyebrow010',mus=.42,wt=.46,smile=.2,
 worn=dict(seed=61,print='ring',stains=2),dyes=[W['a']+[0xb09890,0xa8b0a8],W['b'],W['s'],[0xffffff]],show={1:0xb09890,2:0x6a7078}),
'w7':dict(who=(0,'m'),works=1,g='male',race={A:.9,C:.1},tone=.62,skin=(100,68,50),old=.35,clo='male_casualsuit01',loose=(.12,.18),shoe='shoes03',wrap='beanie',brow='eyebrow009',mus=.5,wt=.5,smile=.2,
 worn=dict(seed=71,base=(.20,.31,.52),bands=1,stains=5,hem=.7,cuff=.6,dirt=(.80,.68,.52)),dyes=[[0xffffff,0xd8dce8,0xf0e8e0],None,[0x8a7f74,0x6a625a],[0x3a3f48,0x7a4038,0x2c2e30,0x8a7a30]],show={1:0xffffff,2:0xffffff,3:0x8a7f74,6:0x3a3f48}),
}
