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
# The people who live under the bridges, made by rough.py. Who they are and how old follows the City's count of people on
# the street in 2018 (see README): of those whose group was noted 65 in a hundred Coloured, 31 Black African, 5 white,
# seven in ten of them men, most between 26 and 45. loose: the size their clothes were made for.
def both(d): return {k.replace('/l-','/'+s+'-').replace('-left-','-'+t+'-'):w for k,w in d.items() for s,t in(('l','left'),('r','right'))}
def gaunt(k,**more): return both({'cheek/l-cheek-volume-decr':1.1*k,'cheek/l-cheek-inner-decr':1.0*k,'cheek/l-cheek-bones-incr':.6*k,'head/head-fat-decr':.9*k,'eyes/l-eye-bag-incr':.6*k,'eyes/l-eye-bag-in':.5*k,'eyes/l-eye-push2-in':.4*k,'forehead/forehead-temple-decr':.8*k,'neck/neck-scale-horiz-decr':.55*k,'neck/neck-scale-depth-decr':.35*k,'mouth/mouth-laugh-lines-in':.6*k,'armslegs/l-lowerarm-fat-decr':.6*k,'armslegs/l-upperarm-fat-decr':.6*k,**more})
WIRED=both({'eyebrows-left-inner-up':.28,'eyebrows-left-down':.12,'eyebrows-left-extern-up':.1,'eye-left-closure':0,'eye-left-opened-up':.35})|{'mouth-corner-puller':.12,'mouth-depression':.03,'mouth-retraction':.22,'neck-platysma':.5}
TIRED=both({'eyebrows-left-inner-up':.42,'eye-left-closure':.24})|{'mouth-corner-puller':.16,'mouth-depression':.08}
BIG=dict(mus=.28,wt=.66)
ROUGH={
'r1':dict(g='male',race={A:.4,C:.35,S:.25},tone=.38,skin=(146,104,78),mus=.18,wt=.05,ht=-.15,t=gaunt(1.15),face=WIRED,seed=1,clo='male_casualsuit02',**M,loose=BIG,top=0x4d5155,bottom=0x5b626b,pouch=1,on={'hood':[0x4d5155]},shoe='shoes05',scuff=1,brow='eyebrow009',stubble=.5,buzz=.7,sores=2,lines=.5,holes=[(-.05,0,1,.40,.30,'knee')]),
'r2':dict(g='male',race={A:.3,C:.45,S:.25},tone=.34,skin=(160,114,86),old=.45,mus=.2,wt=.04,ht=-.2,t=gaunt(1.3),face=WIRED,seed=2,clo='male_casualsuit05',inner=2,soft={2:.3},holes=[(.1,0,-1,.30,.36,'elbow')],loose=BIG,top=0x565a4a,shirt=0x8f8373,bottom=0x625b52,on={'beanie':[0x4f302d]},shoe='shoes02',brow='eyebrow009',stubble=.8,buzz=.8,sores=2,lines=1),
'r3':dict(g='male',race={A:1},tone=.66,skin=(98,68,51),mus=.26,wt=.05,ht=-.15,t=gaunt(1.05),face=WIRED,seed=3,clo='male_casualsuit02',**M,loose=BIG,top=0x76473f,sleeve=0x6b6f73,bottom=0x4a463f,**{'print':0xa8987f},on={'beanie':[0x30353f,0x6b7076]},brow='eyebrow009',stubble=.4,buzz=.9,sores=1,lines=.5,dirt=.95,holes=[(.0,0,-1,.36,.34,'knee')]),
'r4':dict(g='male',race={A:.3,C:.4,S:.3},tone=.42,skin=(140,100,76),scan='old',old=.8,mus=.25,wt=.12,ht=-.3,t=gaunt(.9),face=TIRED,seed=4,clo='male_casualsuit03',soft={0:.3},loose=BIG,top=0x73756f,bottom=0x565046,on={'beanie':[0x3a3d3a],'blanket':[0x6c6863,0x74433e,0x3f4a58]},beard=.18,shoe='shoes04',leather=0xa89c90,brow='eyebrow011',stubble=.7,stub=(.60,.56,.53),lines=1.2),
'r5':dict(g='female',race={A:.35,C:.4,S:.25},tone=.36,skin=(152,110,84),old=.4,mus=.22,wt=.12,t=gaunt(.65),face=TIRED,seed=5,clo='male_casualsuit02',**M,loose=BIG,top=0x6e5862,bottom=0x3f4247,on={'doek':[0x4a5558,0xb0a386,0x84564e],'skirt':[0x4c5147]},slops=0x33495f,brow='eyebrow010',buzz=1,stub=(.26,.21,.19),lines=.8),
'r6':dict(g='male',race={A:.95,C:.05},tone=.7,skin=(86,60,47),old=.5,mus=.42,wt=.2,ht=-.2,t=gaunt(.7),face=TIRED,seed=6,clo='male_worksuit01',upper=0,loose=BIG,top=0x857d70,bottom=0x4c5a69,holes=[(.1,0,1,.34,.40,'knee')],on={'beanie':[0x3b3833,0x5c564b]},beard=.07,shoe='shoes03',brow='eyebrow009',stubble=.8,buzz=.8,lines=.9),
'r7':dict(g='male',race={C:1},tone=.08,skin=(198,140,114),scan='old',old=.75,mus=.28,wt=.1,ht=.05,t=gaunt(1.0),face=TIRED,seed=7,clo='male_casualsuit05',inner=2,soft={2:.3},loose=BIG,top=0x4c5158,shirt=0x827c6e,bottom=0x6c6355,on={},hair='short02',beard=.34,shoe='shoes01',leather=0x8f857b,brow='eyebrow011',eye='blue',stubble=.6,stub=(.72,.66,.62),lines=1.3),
'r8':dict(g='female',race={A:1},tone=.64,skin=(106,74,56),old=.25,mus=.25,wt=.18,t=gaunt(.5),face=TIRED,seed=8,clo='male_casualsuit02',**M,loose=BIG,top=0x47605d,sleeve=0x7d746a,bottom=0x555e6b,on={'doek':[0x7b4639,0xbd9d66,0x33403f],'blanket':[0x7d6450,0x48534f,0xa08c68]},shoe='shoes06',leather=0x8c8a84,brow='eyebrow010',buzz=1,stub=(.26,.21,.19),lines=.6),
}
