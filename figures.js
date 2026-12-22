'use strict';

/* =========================================================
   HandyGym – muscle map and exercise illustrations
   All drawings are original and generated as SVG in code.
   ========================================================= */

(() => {
const MUSCLES = {
  chest: 'Chest', frontDelts: 'Front delts', sideDelts: 'Side delts', rearDelts: 'Rear delts', biceps: 'Biceps', triceps: 'Triceps',
  forearms: 'Forearms', core: 'Core', traps: 'Traps', lats: 'Lats', erectors: 'Lower back', glutes: 'Glutes', quads: 'Quads',
  hamstrings: 'Hamstrings', adductors: 'Adductors', calves: 'Calves', neck: 'Neck'
};
// muscles of exercises outside the table, by category (general names come from older data)
const CAT_MUSCLES = {
  Chest: 'chest', Back: 'lats traps', Legs: 'quads glutes', Shoulders: 'frontDelts sideDelts', Arms: 'biceps triceps',
  Neck: 'neck', Forearms: 'forearms', Core: 'core', 'Front delts': 'frontDelts', 'Side delts': 'sideDelts', 'Rear delts': 'rearDelts',
  Traps: 'traps', Lats: 'lats', 'Lower back': 'erectors', Glutes: 'glutes', Biceps: 'biceps', Triceps: 'triceps',
  Quads: 'quads', Hamstrings: 'hamstrings', Adductors: 'adductors', Abductors: 'glutes', Calves: 'calves'
};

/* ---------- poses ----------
   Side view (v: 's', facing right): h = hip, t = torso lean in degrees (0 upright, 90 bent forward, -90 on the back),
   a / b = near / far hand relative to the shoulder, l / m = near / far ankle (absolute); two extra numbers fix the elbow / knee.
   Front view (v: 'f'): h = hip centre, T = torso length, a / b = hand relative to its shoulder (x points outwards),
   l / m = ankle offset from the centre and absolute y.
   p = [main position, other position]; e = equipment.
   bd = how much the spine is rounded (degrees), air / airM = the near / far foot is off the ground and follows the shin,
   lin = hands and elbows move towards the viewer, so they go in straight lines on the drawing, fn = cyclic movement (phase 0..1),
   away = seen from behind, the arms are in front of the body and so hidden by it. */
const G = 92; // ground level
const GROUND = ['l', 8, 94, 92, 94, 1.5];
const stand = (o = {}) => ({ h: [50, 50.1], t: 0, a: [1, 27], l: [50, 90], ...o });
const sit = (o = {}) => ({ h: [38, 66], t: 0, a: [1, 27], l: [59, 90, 57.8, 69.6], ...o });
const lie = (o = {}) => ({ h: [58, 64], t: -90, a: [0, -27], l: [80, 90], ...o });
const front = (o = {}) => ({ h: [50, 51], T: 27, a: [3, 27], l: [6, 90], ...o });
const fsit = (o = {}) => ({ h: [50, 64], T: 27, a: [3, 27], l: [10, 90, 10, 70], ...o });
const S = (p, e = []) => ({ v: 's', p, e });
const F = (p, e = []) => ({ v: 'f', p, e });
const B = (p, e = []) => ({ v: 'f', back: true, p, e }); // seen from behind
const bench = ['l', 20, 71, 64, 71, 4], legsB = [['l', 26, 71, 26, 94, 2], ['l', 58, 71, 58, 94, 2]];
const flat = [bench, ...legsB, GROUND];
const chair = ['seat', 'back', ['l', 38, 74, 38, 94, 2.5], GROUND];
const stool = ['seat', ['l', 38, 74, 38, 94, 2.5], GROUND];
const inc = { h: [52, 66], t: -52, l: [72, 90, 70, 71] };
const incE = ['back', ['l', 46, 74, 60, 74, 4], ['l', 50, 74, 50, 94, 2.5], ['l', 34, 62, 34, 94, 2], GROUND];

const pressFlat = [lie({ a: [2, -26] }), lie({ a: [8, -9] })];
const pressInc = [{ ...inc, a: [4, -26] }, { ...inc, a: [9, -8] }];
const row = (t, e, extra = {}) => {
  const b = { h: [36, 56], t, l: [46, 90], ...extra };
  return S([{ ...b, a: [-9, 12] }, { ...b, a: [0, 26] }], [...e, GROUND]);
};
const hinge = (h, t, a, e, l = [48, 90]) => S([{ h, t, a, l }, stand({ h: [48, 50.1], a: [2, 27], l })], [...e, GROUND]);
const curl = (e, base = stand) => S([base({ a: [9, 5, 1, 14] }), base({ a: [6, 26, 1, 14] })], e);
const squat = (h, t, a, e) => S([{ h, t, a, l: [46, 90] }, stand({ h: [45.5, 50.1], a, l: [46, 90] })], [...e, GROUND]);
const split = e => S([
  { h: [46, 67], t: 4, a: [1, 27], l: [64, 90], m: [26, 88] },
  { h: [46, 56], t: 2, a: [1, 27], l: [64, 90], m: [26, 88] }], [...e, GROUND]);
const bulgarian = e => S([
  { h: [44, 66], t: 12, a: [1, 27], l: [60, 90], m: [21, 70] },
  { h: [45, 55], t: 6, a: [1, 27], l: [59, 90], m: [21, 70] }], [['l', 8, 74, 28, 74, 4], ['l', 18, 74, 18, 94, 2.5], ...e, GROUND]);
const legExt = m => S([
  sit({ t: -12, a: [2, 24], air: 1, l: [77, 63, 57.5, 67], ...(m ? { m: [56, 87, 57.5, 67] } : {}) }),
  sit({ t: -12, a: [2, 24], air: 1, l: [55, 87, 57.5, 67], ...(m ? { m: [56, 87, 57.5, 67] } : {}) })], [...chair, 'roller']);
const lyingCurl = () => S([
  { h: [48, 62], t: 90, a: [8, 20], l: [33, 43, 28, 63], air: 1 },
  { h: [48, 62], t: 90, a: [8, 20], l: [8, 65, 28, 63], air: 1 }], [['l', 24, 70, 82, 70, 4], ['l', 34, 70, 34, 94, 2], ['l', 72, 70, 72, 94, 2], 'roller', GROUND]);
const calf = (e, a) => S([
  stand({ h: [50, 41], a, l: [50, 80], toe: [7, 6] }), stand({ h: [50, 49], a, l: [50, 89], toe: [7, -2] })], [['l', 53, 89, 66, 89, 5], ...e, GROUND]);
const ohpF = (base, e) => F([base({ a: [3, -26] }), base({ a: [5, -5, 9, 8] })], e);
const latRaise = (e, one) => F([
  front({ a: [27, -1], ...(one ? { b: [3, 27] } : {}) }), front({ a: [5, 26], ...(one ? { b: [3, 27] } : {}) })], [...e, GROUND]);
const pull = (w, a, b) => B([
  { h: [50, 43], T: 27, a: a || [w, -5], l: [5, 78, 7, 62] }, { h: [50, 63], T: 27, a: b || [w - 1, -25], l: [5, 98, 6, 82] }], [['l', 18, 11, 82, 11, 3], ['l', 18, 11, 18, 104, 2], ['l', 82, 11, 82, 104, 2]]);
const pulldown = e => B([
  fsit({ a: [12, -2, 9.5, 10.5] }), fsit({ a: [13, -24] })], [['l', 38, 71, 62, 71, 4], ['l', 50, 71, 50, 94, 3], ...e, GROUND]);
const flyF = (base, e) => F([base({ a: [26, 0] }), base({ a: [-8, 2, 0, 4] })], e);
const seatedRow = (e, o = {}) => S([
  { h: [32, 74], t: -4, a: [8, 15], l: [68, 82, 52, 68], ...o }, { h: [32, 74], t: 12, a: [26, 7], l: [68, 82, 52, 68], ...o }], [...e, GROUND]);
const pushdown = (e, m) => S([
  stand({ t: 6, a: [4, 27, 0, 14], ...m }), stand({ t: 6, a: [12, 9, 0, 14], ...m })], [...e, GROUND]);
const crunchCable = (kneel, e) => kneel
  ? S([{ h: [42, 70], t: 66, bd: 50, a: [11, -1, 6, 12], l: [24, 90, 43, 90] }, { h: [44, 70], t: 10, bd: 5, a: [9, -8, 12, 5], l: [24, 90, 43, 90] }], [...e, GROUND])
  : S([stand({ h: [46, 52], t: 52, bd: 50, a: [11, -3, 8, 11] }), stand({ h: [49, 51], t: 6, bd: 5, a: [9, -8, 12, 5] })], [...e, GROUND]);
const dip = t => S([
  { h: [47, 67], t: t + 8, A: [52, 54], a: 0, l: [31, 82, 48, 87] }, { h: [49, 53], t, A: [52, 54], a: 0, l: [33, 74, 51, 73] }], [['l', 40, 56, 70, 56, 3], ['l', 64, 56, 64, 98, 2.5], ['l', 8, 98, 92, 98, 1.5]]);

const cyc = (fn, e) => ({ ...S([fn(0), fn(.5), fn(.25), fn(.75)], e), fn });

const EXERCISES = {
  // name: [primary muscles, secondary muscles, drawing]
  'Bench Press (Barbell)': ['chest', 'triceps frontDelts', S(pressFlat, [...flat, 'bar'])],
  'Bench Press (Dumbbell)': ['chest', 'triceps frontDelts', S(pressFlat, [...flat, 'db'])],
  'Close-Grip Bench Press': ['triceps', 'chest frontDelts', S([lie({ a: [2, -26] }), lie({ a: [12, -8] })], [...flat, 'bar'])],
  'Incline Bench Press (Barbell)': ['chest', 'triceps frontDelts', S(pressInc, [...incE, 'bar'])],
  'Incline Bench Press (Dumbbell)': ['chest', 'triceps frontDelts', S(pressInc, [...incE, 'db'])],
  'Incline Bench Press (Smith Machine)': ['chest', 'triceps frontDelts', S(pressInc.map((p, i) => ({ ...p, a: [6, i ? -8 : -25] })), [...incE, ['l', 37, 8, 37, 94, 2.5], 'bar'])],
  'Incline Chest Press (Machine)': ['chest', 'triceps frontDelts', S([sit({ t: -25, a: [22, -15] }), sit({ t: -25, a: [9, 1] })], [...chair, ['lever', 74, 84]])],
  'Chest Fly (Dumbbell)': ['chest', '', flyF(o => front({ l: [11, 80, 10, 68], ...o }), [['l', 50, 14, 50, 58, 22], 'db'])],
  'Chest Fly (Machine)': ['chest', '', flyF(fsit, [['l', 50, 30, 50, 62, 16], ['l', 38, 71, 62, 71, 4], ['l', 50, 71, 50, 94, 3], 'grip', GROUND])],
  'Chest Fly (Cable)': ['chest', '', flyF(front, [['l', 6, 6, 6, 94, 3], ['l', 94, 6, 94, 94, 3], ['cable', 94, 14], GROUND])],
  'Dips': ['chest triceps', 'frontDelts', dip(14)],
  'Triceps Dips': ['triceps', 'chest frontDelts', dip(2)],
  'Seated Dip (Machine)': ['triceps', 'chest frontDelts', S([sit({ a: [8, 25] }), sit({ a: [9, 10] })], [...chair, ['lever', 78, 58]])],
  'Push-Up': ['chest', 'triceps frontDelts', S([
    { h: [45.5, 71], t: 72, A: [72, 91], a: 0, l: [8, 87], toe: [2, 6] }, { h: [46.8, 81], t: 83, A: [72, 91], a: 0, l: [7, 88], toe: [2, 5] }], [GROUND])],

  'Deadlift (Barbell)': ['glutes erectors hamstrings', 'traps', hinge([31, 69], 66, [-1, 27], ['bar'])],
  'Trap Bar Deadlift': ['erectors hamstrings glutes', 'quads traps', hinge([32, 72], 56, [-4, 26.5], ['bar'])],
  'Romanian Deadlift': ['hamstrings glutes', 'erectors', hinge([37, 54], 72, [-7, 25], ['bar'])],
  'Stiff-Leg Deadlift (Barbell)': ['hamstrings glutes', 'erectors traps', hinge([42, 52], 86, [-8, 26], ['bar'])],
  'Seated Cable Deadlift': ['hamstrings glutes', 'erectors', S([
    { h: [30, 74], t: 52, bd: 14, a: [22, 16], l: [68, 82, 50, 72] }, { h: [30, 74], t: -6, bd: 0, a: [23, 14], l: [68, 82, 50, 72] }], [['l', 16, 81, 46, 81, 4], ['l', 72, 74, 76, 92, 3], ['l', 92, 60, 92, 94, 3], ['cable', 92, 76], GROUND])],
  'Jefferson Curl': ['erectors', 'hamstrings', S([
    { h: [43, 40], t: 126, bd: 75, hd: 10, a: [-3, 27], l: [48, 78] }, { h: [48, 39], t: 0, bd: 0, hd: 0, a: [2, 27], l: [48, 78] }], [['l', 32, 86, 62, 86, 10], 'bar', ['l', 8, 94, 92, 94, 1.5]])],
  'Pull-Up': ['lats', 'biceps traps rearDelts', pull(13)],
  'Chin-Up': ['lats biceps', 'traps rearDelts', pull(0, [0, -5, 5, 10], [0, -25, 3, -13])],
  'Lat Pulldown (Cable)': ['lats', 'traps biceps rearDelts', pulldown(['bar0', ['ccable', 50, 0]])],
  'Lat Pulldown (Machine)': ['lats', 'biceps traps rearDelts', pulldown(['grip', ['lever', 80, 0], ['l', 20, 0, 80, 0, 3]])],
  'Bent-Over Row (Barbell)': ['lats traps', 'biceps rearDelts erectors', row(66, ['bar'])],
  'Underhand Row (Barbell)': ['lats traps', 'biceps rearDelts', row(48, ['bar'])],
  'T-Bar Row': ['lats traps', 'biceps rearDelts', row(58, [['rod', 8, 92], 'bar'])],
  'Meadows Row': ['lats traps', 'biceps rearDelts', row(66, [['rod', 94, 92], 'bar'], { b: [3, 25], l: [54, 90], m: [22, 90] })],
  'Single-Arm Row (Dumbbell)': ['lats traps', 'biceps rearDelts', row(76, [['l', 22, 78, 78, 78, 4], ['l', 30, 78, 30, 94, 2], ['l', 70, 78, 70, 94, 2], 'db'], { b: [6, 24], l: [42, 90], m: [18, 75, 37, 75] })],
  'Seated Row (Cable)': ['lats traps', 'biceps rearDelts', seatedRow([['l', 16, 81, 48, 81, 4], ['l', 72, 74, 76, 92, 3], ['l', 92, 50, 92, 94, 3], ['cable', 92, 64]])],
  'Seated Row': ['lats traps', 'biceps rearDelts', S([sit({ a: [7, 14] }), sit({ a: [26, 6] })], [...stool, 'front', ['lever', 80, 90]])],
  'Low Row': ['lats traps', 'biceps rearDelts', S([sit({ t: 14, a: [-2, 18] }), sit({ t: 14, a: [18, 20] })], [...stool, 'front', ['lever', 84, 88], ['plate', 84, 84, 8]])],
  'Shrug (Dumbbell)': ['traps', '', B([front({ T: 27, up: 5 }), front({ T: 27, up: 0 })], ['db', GROUND])],
  'Back Extension': ['erectors glutes', 'hamstrings', S([
    { h: [50, 54], t: 45, a: [5, 8, 11, -3], l: [22, 82] }, { h: [50, 54], t: 122, a: [-6.7, 6.7, 5.4, 10], l: [22, 82] }], [['l', 40, 62, 54, 66, 6], ['l', 48, 66, 48, 94, 2.5], ['l', 15, 80, 24, 90, 3], GROUND])],
  'Back Extension (Machine)': ['erectors', 'glutes', S([sit({ t: -22, bd: -8, a: [7, 13] }), sit({ t: 30, bd: 26, a: [7, 13] })], [...stool, 'back'])],

  'Squat (Barbell)': ['quads glutes', 'hamstrings adductors', squat([31, 71], 40, [6, 4, 0, 13], ['backbar'])],
  'Front Squat': ['quads glutes', 'adductors erectors', squat([33, 73], 20, [6, -1, 14, 4], ['frontbar'])],
  'Hack Squat': ['quads glutes', 'adductors', S([
    { h: [47, 71], t: -36, a: [10, 4, 7, 13], l: [70, 86] }, { h: [37, 57], t: -36, a: [10, 4, 7, 13], l: [70, 86] }], ['back', ['l', 14, 38, 58, 94, 2.5], ['l', 66, 94, 82, 82, 4], ['l', 14, 38, 14, 94, 2.5], GROUND])],
  'Leg Press': ['quads glutes', 'hamstrings adductors', S([
    { h: [34, 78], t: -48, a: [18, 20], l: [50, 61], toe: [-4, -7] }, { h: [34, 78], t: -48, a: [18, 20], l: [65, 52], toe: [-4, -7] }].reverse(), ['back', ['l', 30, 86, 44, 86, 4], 'press', ['l', 48, 92, 92, 48, 2.5], GROUND])],
  'Lunges': ['quads glutes', 'hamstrings adductors', split(['db'])],
  'Split Squat (Barbell)': ['quads glutes', 'hamstrings adductors', (d => (d.p.forEach(p => { p.a = [6, 4, 0, 13]; }), d))(split(['backbar']))],
  'Bulgarian Split Squat': ['quads glutes', 'hamstrings adductors', (d => (d.p.forEach(p => { p.a = [12, 9, 2, 14]; }), d))(bulgarian([]))],
  'Bulgarian Split Squat (Dumbbell)': ['quads glutes', 'hamstrings adductors', bulgarian(['db'])],
  'Leg Extension': ['quads', '', legExt(false)],
  'Single-Leg Extension': ['quads', '', legExt(true)],
  'Leg Curl': ['hamstrings', '', lyingCurl()],
  'Lying Leg Curl': ['hamstrings', '', lyingCurl()],
  'Seated Leg Curl': ['hamstrings', '', S([
    sit({ t: -12, a: [2, 24], air: 1, l: [44, 82, 57.5, 67] }), sit({ t: -12, a: [2, 24], air: 1, l: [77, 64, 57.5, 67] })], [...chair, 'roller', ['l', 48, 58, 56, 58, 3.5]])],
  'Single-Leg Curl': ['hamstrings', '', S([
    stand({ t: 14, a: [20, 14], l: [32, 67, 51, 70], m: [50, 90], air: 1 }), stand({ t: 14, a: [20, 14], l: [48, 89, 51, 70], m: [50, 90], air: 1 })], [['l', 78, 34, 78, 94, 3], ['l', 58, 60, 58, 76, 4], ['l', 58, 68, 78, 68, 2.5], 'roller', GROUND])],
  'Hip Thrust': ['glutes', 'hamstrings', S([
    { h: [55, 63], t: -88, a: [20, 7], l: [76, 90] }, { h: [51, 80], t: -58, a: [19, 12], l: [76, 90] }], [['l', 14, 71, 30, 71, 5], ['l', 22, 71, 22, 94, 3], 'hipbar', GROUND])],
  'Hip Abduction': ['glutes', '', F([
    fsit({ a: [4, 24], l: [23, 88, 20, 70] }), fsit({ a: [4, 24], l: [6, 90, 6, 70] })], [['l', 50, 32, 50, 62, 16], ['l', 38, 71, 62, 71, 4], ['l', 50, 71, 50, 94, 3], 'kneeout', GROUND])],
  'Hip Adduction': ['adductors', '', F([
    fsit({ a: [4, 24], l: [23, 88, 20, 70] }), fsit({ a: [4, 24], l: [6, 90, 6, 70] })], [['l', 50, 32, 50, 62, 16], ['l', 38, 71, 62, 71, 4], ['l', 50, 71, 50, 94, 3], 'kneein', GROUND])],
  'Calf Raise': ['calves', '', calf([], [1, 27])],
  'Standing Calf Raise (Machine)': ['calves', '', calf(['shoulderpad'], [8, 3, 2, 13])],
  'Seated Calf Raise': ['calves', '', S([
    sit({ h: [36, 63], a: [20, 18], l: [58, 82, 56, 61], toe: [7, 6] }), sit({ h: [36, 65], a: [20, 19], l: [58, 88, 56, 68], toe: [7, -2] })], ['seat', ['l', 36, 73, 36, 94, 2.5], ['l', 61, 90, 74, 90, 5], 'kneepad', GROUND])],

  'Overhead Press (Barbell)': ['frontDelts', 'sideDelts triceps traps', ohpF(front, ['bar0', GROUND])],
  'Overhead Press (Dumbbell)': ['frontDelts', 'sideDelts triceps traps', ohpF(fsit, [['l', 50, 34, 50, 62, 16], ['l', 38, 71, 62, 71, 4], ['l', 50, 71, 50, 94, 3], 'db', GROUND])],
  'Arnold Press': ['frontDelts', 'sideDelts triceps', F([fsit({ a: [3, -26] }), fsit({ a: [-3, 0, 2, 13] })], [['l', 50, 34, 50, 62, 16], ['l', 38, 71, 62, 71, 4], ['l', 50, 71, 50, 94, 3], 'db', GROUND])],
  'Lateral Raise (Dumbbell)': ['sideDelts', '', latRaise(['db'])],
  'Lateral Raise (Cable)': ['sideDelts', '', latRaise([['l', 12, 30, 12, 94, 3], ['cable1', 12, 90]], true)],
  'Front Raise': ['frontDelts', '', S([stand({ a: [27, -1] }), stand({ a: [4, 26] })], ['db', GROUND])],
  'Rear Delt Raise (Dumbbell)': ['rearDelts', 'traps', B([
    { h: [50, 50], T: 13, hd: 7, a: [26, -3], l: [6, 90] }, { h: [50, 50], T: 13, hd: 7, a: [1, 26], l: [6, 90] }], ['db', GROUND])],
  'Rear Delt Raise (Cable)': ['rearDelts', 'traps', { ...B([
    front({ a: [26, -1] }), front({ a: [-14, -2, -3, 2] })], [['l', 6, 6, 6, 94, 3], ['l', 94, 6, 94, 94, 3], ['xcable', 94, 22], GROUND]), away: 1 }],
  'Powell Raise (Dumbbell)': ['rearDelts', '', { ...B([ // lying on the side on an incline bench
    { h: [60, 68], T: 27, lean: -52, a: [17, -20, 9, -10.5], b: [6, 14, -4, 12], l: [16, 90, 14, 76], m: [-6, 90, -4, 78] },
    { h: [60, 68], T: 27, lean: -52, a: [-1, 28, -.5, 14.5], b: [6, 14, -4, 12], l: [16, 90, 14, 76], m: [-6, 90, -4, 78] }],
  [['l', 24, 52, 58, 79, 5], ['l', 30, 58, 30, 94, 2.5], ['l', 58, 80, 58, 94, 2.5], 'db1', GROUND]), away: 1 }],
  'Face Pull': ['rearDelts traps', '', { ...S([
    stand({ t: -6, a: [8, -7, -6, -2] }), stand({ t: 0, a: [27, -3, 14, -1] })], [['l', 94, 6, 94, 94, 3], ['cable', 94, 18], GROUND]), lin: 1 }],

  'Bicep Curl (Barbell)': ['biceps', '', curl(['bar', GROUND])],
  'Bicep Curl (Dumbbell)': ['biceps', '', curl(['db', GROUND])],
  'Bicep Curl (Cable)': ['biceps', '', curl([['l', 88, 30, 88, 94, 3], ['cable', 88, 90], 'grip', GROUND])],
  'Single-Arm Curl (Cable)': ['biceps', '', curl([['l', 88, 30, 88, 94, 3], ['cable', 88, 90], 'grip', GROUND], o => stand({ ...o, b: [-3, 26] }))],
  'Hammer Curl': ['biceps', 'forearms', curl(['dbv', GROUND])],
  'Reverse Curl (Barbell)': ['biceps forearms', '', curl(['bar', GROUND])],
  'Seated Bicep Curl': ['biceps', '', curl([...chair, 'db'], sit)],
  'Preacher Curl (Barbell)': ['biceps', '', S([
    sit({ t: 10, a: [13, -4, 10, 9] }), sit({ t: 10, a: [20, 18, 10, 9] })], [...stool, ['l', 46, 48, 58, 60, 5], ['l', 54, 58, 54, 94, 2.5], 'bar'])],
  'Triceps Pushdown (Cable)': ['triceps', '', pushdown([['l', 80, 2, 80, 94, 3], ['l', 66, 2, 80, 2, 3], ['cable', 66, 2], 'grip'])],
  'Single-Arm Triceps Extension (Cable)': ['triceps', '', pushdown([['l', 80, 2, 80, 94, 3], ['l', 66, 2, 80, 2, 3], ['cable', 66, 2], 'grip'], { b: [-3, 26] })],
  'Triceps Extension (Machine)': ['triceps', '', S([sit({ a: [23, 12, 12, 7] }), sit({ a: [14, -6, 12, 7] })], [...chair, ['l', 46, 54, 58, 52, 4], ['l', 54, 54, 54, 94, 2.5], 'grip'])],
  'Skull Crusher': ['triceps', '', S([lie({ a: [-15, -13, -2, -14] }), lie({ a: [-2, -27, -1, -14] })], [...flat, 'bar'])],

  'Plank': ['core', '', S([
    { h: [46.7, 80], t: 83, a: [14, 13, 1, 14], l: [7, 86], toe: [2, 6] }, { h: [46.7, 79], t: 85, a: [14, 13, 1, 14], l: [7, 86], toe: [2, 6] }], [GROUND])],
  'Kneeling Cable Crunch': ['core', '', crunchCable(true, [['l', 88, 4, 88, 94, 3], ['l', 72, 4, 88, 4, 3], ['cable', 72, 4]])],
  'Standing Cable Crunch': ['core', '', crunchCable(false, [['l', 90, -6, 90, 94, 3], ['l', 74, -6, 90, -6, 3], ['cable', 74, -6]])],
  'Pulldown Crunch': ['core', '', S([sit({ t: 40, bd: 55, a: [11, -4, 8, 11] }), sit({ t: 0, bd: 5, a: [9, -9, 12, 4] })], [...stool, ['l', 86, 2, 86, 94, 3], ['l', 68, 2, 86, 2, 3], ['cable', 68, 2]])],
  'Hanging Leg Raise': ['core', '', S([
    { h: [50, 61], t: -3, bd: 18, air: 1, a: [2, -26], l: [89, 54] }, { h: [50, 62], t: 0, bd: 0, air: 1, a: [0, -26], l: [51, 101.5] }], [['l', 30, 7, 70, 7, 3], ['l', 30, 7, 30, 104, 2]])],
  'Knee Raise': ['core', '', S([
    { h: [50, 61], t: -3, bd: 18, air: 1, a: [2, -26], l: [67, 76, 69, 56] }, { h: [50, 62], t: 0, bd: 0, air: 1, a: [0, -26], l: [50, 102, 51, 82] }], [['l', 30, 7, 70, 7, 3], ['l', 30, 7, 30, 104, 2]])],
  'Straight Leg Raise': ['core', '', S([
    { h: [52, 87], t: -90, a: [26, 4], air: 1, l: [62, 48] }, { h: [52, 87], t: -90, a: [26, 4], air: 1, l: [91.8, 85] }], [GROUND])],
  'Crunch': ['core', '', S([
    { h: [48, 87], t: -66, bd: 48, a: [-1, -11, 11, -7], l: [72, 90] }, { h: [48, 87], t: -88, bd: 0, a: [-10, -4, 3, -13], l: [72, 90] }], [GROUND])],
  'Russian Twist': ['core', '', F([
    { h: [50, 70], T: 25, a: [12, 16, 9, 9], b: [-32, 15, -10, 12], l: [9, 82, 11, 62] }, { h: [50, 70], T: 25, a: [-32, 15, -10, 12], b: [12, 16, 9, 9], l: [9, 82, 11, 62] }], ['ball', ['l', 8, 86, 92, 86, 1.5]])],
  'Ab Wheel': ['core', '', S([
    { h: [42, 75], t: 80, bd: 0, A: [90, 86], a: 0, l: [10, 90, 29, 90] }, { h: [32, 71], t: 66, bd: 20, A: [60, 86], a: 0, l: [10, 90, 29, 90] }], ['wheel', GROUND])],
  'Side Bend (Dumbbell)': ['core', '', F([front({ lean: 24, a: [3, 27], b: [0, 21, 9, 11] }), front({ lean: -6, a: [3, 27], b: [0, 21, 9, 11] })], ['db1', GROUND])],
  'Torso Rotation (Cable)': ['core', '', F([
    front({ a: [25, 3], b: [-42, 3, -14, 8] }), front({ a: [-42, 3, -14, 8], b: [25, 3] })], [['l', 4, 14, 4, 94, 3], ['cable1', 4, 28], GROUND])],

  'Treadmill': ['quads calves', 'hamstrings glutes', cyc(ph => {
    const rad = Math.PI / 180, at = (o, g, n) => [o[0] + Math.sin(g * rad) * n, o[1] + Math.cos(g * rad) * n], wave = x => Math.cos(x * 2 * Math.PI);
    const h = [46, 45 - .8 * wave(ph * 2)];
    const leg = x => { const th = 9 + 29 * wave(x), k = at(h, th, 20); return [...at(k, th - 14 - 80 * Math.max(0, wave(x - .72)) ** 1.5, 20), ...k]; };
    const arm = x => { const g = -8 - 30 * wave(x), q = at([0, 0], g, 14); return [...at(q, g + 85, 13), ...q]; };
    return { h, t: 8, a: arm(ph), b: arm(ph + .5), l: leg(ph), m: leg(ph + .5), air: 1, airM: 1 };
  }, [['l', 8, 90, 82, 90, 5], ['l', 80, 90, 86, 42, 3], ['l', 76, 42, 88, 42, 3]])],
  'Stationary Bike': ['quads', 'hamstrings glutes calves', cyc(ph => {
    const g = ph * 2 * Math.PI, x = 8 * Math.cos(g), y = 8 * Math.sin(g);
    return { h: [37, 48], t: 34, a: [20, 14], l: [52 + x, 76 + y], m: [52 - x, 76 - y], toe: [8, 2], toeM: [8, 2] };
  }, [['l', 28, 55, 44, 55, 4], ['l', 36, 55, 42, 92, 3], ['l', 72, 40, 74, 92, 3], ['l', 66, 40, 76, 40, 3], ['plate', 52, 79, 8], ['l', 26, 93, 86, 93, 3]])],
  'Rowing Machine': ['lats quads', 'hamstrings glutes biceps erectors', S([
    { h: [28, 78], t: -14, a: [13, 13], l: [66, 82] }, { h: [46, 78], t: 22, a: [27, 4], l: [66, 82] }], [['l', 8, 88, 92, 88, 3], 'seat', ['plate', 88, 74, 10], ['cable', 88, 68], ['l', 70, 74, 74, 88, 3], 'grip'])],
  'Neck Flexion (Cable)': ['neck', '', S([sit({ hd: 38 }), sit({ hd: -16 })], [...stool, ['l', 6, 14, 6, 94, 3], ['hcable', 6, 24]])]
};

/* ---------- lookups ---------- */
// category = first main muscle, except for these
const EX_CAT = {
  'Deadlift (Barbell)': 'Lower back', 'Hip Abduction': 'Abductors',
  'Reverse Curl (Barbell)': 'Forearms', 'Treadmill': 'Cardio', 'Stationary Bike': 'Cardio', 'Rowing Machine': 'Cardio'
};
function exerciseCat(name) {
  if (!EXERCISES[name]) return '';
  return EX_CAT[name] || MUSCLES[EXERCISES[name][0].split(' ')[0]];
}
function musclesFor(name, cat) {
  const x = EXERCISES[name];
  const list = s => s ? s.split(' ') : [];
  return x ? { main: list(x[0]), other: list(x[1]) } : { main: list(CAT_MUSCLES[cat]), other: [] };
}
// working sets per muscle: main muscle = 1, secondary = 0.5, warm-ups are skipped
function muscleSets(workout, catOfName, figOf) {
  const out = {};
  for (const ex of workout.exercises) {
    const n = ex.sets.filter(s => s.t !== 'warmup').length;
    if (!n) continue;
    const m = musclesFor(figOf(ex.name), catOfName(ex.name));
    m.main.forEach(k => { out[k] = (out[k] || 0) + n; });
    m.other.forEach(k => { out[k] = (out[k] || 0) + n / 2; });
  }
  return Object.entries(out).sort((a, b) => b[1] - a[1]);
}

/* ---------- anatomy ----------
   Front / back atlas: right half of the body, x = distance from the centre line, y = 0..203.
   Shapes are smoothed, mirrored and shaded. Group letter says which bone moves the shape in the illustrations:
   T torso, N head and neck, C on the centre line (half outline, drawn once), U upper arm, L lower arm, H thigh, K shin, F foot. */
const HAND = [
  ['L', '', [36.4, 102.2, 39.9, 101.6, 42.4, 104.6, 43.2, 109.6, 41, 111.6, 38.2, 110.4, 36.6, 106.4]],
  ['L', '', [42.7, 110.2, 44, 111.4, 45, 115.8, 44.5, 117.6, 43.4, 115]],
  ['L', '', [41.4, 111.6, 42.7, 112, 43.7, 118.2, 43, 119.8, 41.9, 116.4]],
  ['L', '', [40, 111.7, 41.2, 112.1, 41.9, 118.8, 41.1, 120, 40.2, 116.4]],
  ['L', '', [38.5, 111, 39.8, 111.6, 40, 117, 39.2, 118, 38.6, 114.6]],
  ['L', '', [42.4, 103.8, 44.4, 106, 46.6, 110, 46.2, 111.4, 43.7, 108.8]]
];
const SKULL = [0, 1.8, 4.6, 2.7, 7.9, 6, 9, 11, 8.7, 15.6, 7.5, 20.2, 5.2, 24.4, 2.5, 26.8, 0, 27.2];
const EAR = [8.7, 12, 10.2, 11.5, 10.3, 14.6, 9.2, 17.6, 8.3, 15.6];
const BODY_FRONT = [
  ['N', 'neck', [5.6, 24.5, 6.3, 29, 3.6, 35.6, 1, 37.4, 1.8, 33.6, 4.2, 28.4]],
  ['C', '', [0, 28.4, 3, 27.6, 3.3, 29.6, 1.1, 34, 0, 34.8]],
  ['N', '', EAR], ['C', '', SKULL],
  ['T', 'traps', [6.9, 30.2, 8.6, 33.2, 15.8, 36.7, 11.5, 37.6, 5.3, 36.7]],
  ['T', 'chest', [0.8, 39.8, 7, 38.7, 15.8, 39.2, 19.8, 42.4, 14, 45, 7, 45.4, 0.8, 45]],
  ['T', 'chest', [0.8, 46, 7.5, 46.4, 14.6, 46, 20.2, 43.6, 21.6, 48.8, 19.6, 54.4, 14, 58.2, 7.4, 58.9, 2.2, 57.2, 0.8, 52]],
  ['T', 'core', [15.4, 59.4, 20.8, 56, 20.5, 59.8, 15.6, 62.4]],
  ['T', 'core', [14.8, 63.2, 20.2, 60.8, 19.7, 64.4, 14.5, 66.4]],
  ['T', 'core', [14.2, 67.2, 19.4, 65.4, 18.6, 69.2, 13.9, 70.6]],
  ['T', 'core', [13.5, 71.6, 18.4, 70.2, 17, 77.6, 17, 84, 19, 92, 14.8, 95.6, 12.1, 90, 12.1, 80]],
  ['T', 'core', [0.7, 60.4, 6, 60.2, 12.8, 61.2, 12.4, 66, 6, 67.2, 0.7, 66.9]],
  ['T', 'core', [0.7, 68.2, 6.5, 68.4, 12.4, 67.5, 11.9, 74, 6, 75.1, 0.7, 74.9]],
  ['T', 'core', [0.7, 76.2, 6, 76.4, 11.5, 75.5, 11.3, 83, 6, 84.2, 0.7, 84.1]],
  ['T', 'core', [0.7, 85.5, 6, 85.6, 11.1, 84.7, 11, 92, 7.8, 99, 3.8, 105.4, 0.7, 108.4]],
  ['T', '', [11.8, 93, 14.4, 96.8, 8.2, 104.2, 2.6, 109.4, 6.6, 102]],
  ['T', 'glutes', [16.4, 95.6, 19.8, 95.2, 22.2, 102, 22.8, 110, 20, 104.6, 17.6, 99]],
  ['U', 'triceps', [29, 54, 30.6, 58, 32.2, 65, 31.9, 71, 30.7, 65]],
  ['U', 'biceps', [23.5, 54.6, 25.6, 53, 26.9, 58, 27.5, 65, 27.4, 72.6, 25.2, 69, 23.6, 62]],
  ['U', 'biceps', [27.5, 57.4, 29.3, 59.2, 30.6, 65, 30.2, 71, 28.2, 73.8, 28.3, 66]],
  ['U', 'frontDelts', [17.4, 38.5, 21.8, 39, 24.7, 44, 25.3, 51, 23.6, 54, 21.8, 47.8, 19.8, 42.8]],
  ['U', 'sideDelts', [22.7, 39.2, 26.6, 41.2, 29.5, 46, 30, 51.6, 27.7, 57, 26.1, 51.8, 25.5, 44.6]],
  ['L', 'forearms', [34, 75.6, 36.6, 82, 38.7, 91, 39.7, 100.4, 38.2, 100.2, 37.2, 91, 35.7, 83]],
  ['L', 'forearms', [27.2, 75.2, 30, 76.2, 32.7, 84.4, 35.5, 93, 36.9, 100.8, 34.9, 98.6, 31.2, 90, 28.4, 82]],
  ['L', 'forearms', [30.3, 72.2, 32.6, 73.4, 35.3, 80, 36.7, 88, 37.3, 95, 34.3, 87.4, 31.7, 80]],
  ...HAND,
  ['H', 'adductors', [1.2, 111.4, 6, 106.6, 10.8, 102, 8.7, 111, 6.4, 121.4, 4.4, 121.6, 2.4, 116.6]],
  ['H', 'adductors', [5.2, 123.6, 6.7, 122.2, 6.6, 130.6, 7, 137.4, 5.9, 132]],
  ['H', '', [15.4, 98.2, 13.3, 103, 9.9, 114, 7.7, 127, 7.6, 137, 6.9, 130, 8.6, 117, 11.5, 105]],
  ['H', 'quads', [18.4, 98.8, 21.6, 105.6, 23.2, 117, 21.9, 131, 18.6, 142, 16.4, 138.8, 18, 127, 18.8, 114]],
  ['H', 'quads', [10.5, 117.6, 11.4, 128, 13.1, 137.6, 13.5, 143.2, 10.6, 144.4, 8.5, 139, 8.3, 129]],
  ['H', 'quads', [13.8, 100.8, 16.6, 103.8, 17.8, 114, 17.1, 126, 14.8, 138, 13, 134, 11.6, 124, 11.4, 112]],
  ['K', '', [11, 145.4, 14, 144.4, 16.6, 146, 16.7, 150, 14.2, 153.2, 11.3, 151.5]],
  ['K', 'calves', [8.7, 153.6, 11, 156, 11.9, 165, 11.3, 175.4, 9.3, 172, 7.5, 164]],
  ['K', 'calves', [11.5, 176.4, 12.4, 182, 12.4, 189.8, 11.2, 187, 10.3, 178.6]],
  ['K', '', [18.7, 155.2, 20.3, 163.6, 18.8, 174.6, 16, 187.6, 16.7, 178, 18.9, 167]],
  ['K', '', [14.5, 155, 17.2, 153.8, 18.4, 160, 17.6, 171, 15, 182, 13.6, 189, 13, 176, 13.2, 164]],
  ['F', '', [11.5, 190.4, 14.7, 190.8, 16.6, 195, 18.6, 198.6, 13, 199.8, 11, 196.4]],
  ['F', '', [11, 199.9, 13.2, 200.1, 13.2, 202.6, 11.2, 202.8]], ['F', '', [13.7, 200, 15.1, 199.8, 15, 202.2, 13.8, 202.4]],
  ['F', '', [15.5, 199.7, 16.7, 199.5, 16.6, 201.7, 15.6, 201.9]], ['F', '', [17.1, 199.4, 18.1, 199.1, 18.1, 201, 17.2, 201.3]], ['F', '', [18.5, 198.8, 19.4, 198.6, 19.4, 200.2, 18.6, 200.5]]
];
const BODY_BACK = [
  ['N', 'neck', [0.4, 27.4, 4.8, 25, 5.9, 30, 4.2, 33.8, 0.4, 34.2]],
  ['N', '', EAR], ['C', '', SKULL],
  ['T', 'traps', [0.4, 35, 4.6, 34.4, 6.8, 30.4, 9, 33.5, 17.6, 37.6, 14, 40.4, 8, 42, 0.4, 42.6]],
  ['T', 'traps', [0.4, 43.5, 8.2, 43, 13.6, 41.7, 10.5, 46.7, 7.2, 52.2, 0.4, 53.8]],
  ['T', 'traps', [0.4, 54.8, 6.8, 53.2, 4.8, 60, 2.5, 67.6, 0.4, 71.6]],
  ['T', 'lats', [11.4, 46.9, 14.8, 44.3, 20, 48.8, 22.8, 52.8, 17.4, 53.9, 9.9, 52.8]],
  ['T', 'lats', [9, 54, 17, 55.2, 22.6, 54.2, 21.8, 58.6, 14, 59]],
  ['T', 'lats', [7.5, 54.8, 13, 60, 21.7, 60, 20.5, 67, 17.5, 77, 14, 83.8, 10, 76.8, 5.6, 68.8, 4.6, 64.6]],
  ['T', 'erectors', [0.4, 73, 3, 68.4, 5.7, 70.8, 9.6, 78, 10.6, 86, 8, 94, 3.6, 95.6, 0.4, 97.4]],
  ['T', 'core', [15, 83.8, 17.6, 79, 17.4, 86, 19.2, 92.6, 14, 92.6, 11.7, 88]],
  ['T', 'glutes', [11, 93.6, 19.2, 94, 22, 101, 21.2, 107, 16.2, 100.6, 9.4, 97]],
  ['T', 'glutes', [0.5, 99, 5, 96.8, 10, 98.6, 16, 102, 20.8, 108.4, 20.2, 115, 14, 119.4, 6, 118.8, 0.8, 115.2]],
  ['U', 'triceps', [23.3, 54.6, 26.5, 54.4, 27.3, 61, 27.1, 69.2, 25.3, 69.2, 23.5, 62.6]],
  ['U', 'triceps', [27.5, 55.6, 29.8, 57, 32, 64.4, 31.8, 70.2, 29, 72.8, 28, 64]],
  ['U', 'triceps', [26.2, 70.2, 28.3, 69.4, 29.4, 74.4, 27.4, 76.6]],
  ['U', 'sideDelts', [24.8, 40.2, 28.4, 43.6, 30.1, 50, 28.5, 56.4, 27.4, 52, 27.2, 45]],
  ['U', 'rearDelts', [15.6, 40.7, 20, 38.7, 24, 40.2, 26.5, 45, 26.7, 51.8, 24.4, 53.4, 20.4, 48.2, 16, 44.4]],
  ['L', '', [29.5, 73.8, 31.7, 73, 32.2, 77, 30, 78.4]],
  ['L', 'forearms', [28, 77.6, 31.8, 80, 34, 88.6, 37, 98, 37.4, 101.4, 34, 95.4, 29.8, 86]],
  ['L', 'forearms', [32.3, 72.4, 35, 77, 37, 84, 38.9, 93, 40, 100.8, 37.6, 97, 34.8, 88, 32.8, 80]],
  ...HAND,
  ['H', 'quads', [20.8, 113.6, 23.2, 118, 22.2, 131, 19.6, 143, 19.5, 134, 20.7, 125]],
  ['H', 'adductors', [1, 116.8, 3, 119, 4.2, 127, 2.5, 122.4]],
  ['H', 'hamstrings', [3.6, 119.6, 7.6, 120.9, 9.2, 134, 9.8, 148, 7.8, 143, 5.1, 130.6]],
  ['H', 'hamstrings', [13.5, 121, 18.8, 119, 20, 127, 18.7, 138, 17.7, 148, 15.4, 143, 13.9, 132]],
  ['H', 'hamstrings', [8.6, 121, 12.7, 121.2, 13.1, 132, 13.3, 141, 11.6, 147, 10, 137]],
  ['K', '', [11, 148.4, 15.4, 148, 13.2, 152.8]],
  ['K', 'calves', [17.9, 173, 16.9, 182, 15.2, 188, 13.9, 180, 14, 174.6, 16.4, 174.8]],
  ['K', 'calves', [12.6, 176.6, 12.8, 188, 11.3, 185, 9.9, 175]],
  ['K', 'calves', [13.9, 153.2, 17.2, 149.4, 20.4, 158, 19.6, 167, 16.6, 173.4, 14.2, 170]],
  ['K', 'calves', [9, 149.4, 12.7, 153.2, 13.4, 165, 12.8, 175, 9.6, 172, 7.3, 163.4]],
  ['F', '', [12.7, 182, 14, 182, 15.1, 192, 11.9, 192]],
  ['F', '', [16.2, 194.4, 19.6, 199.4, 17, 200.4]],
  ['F', '', [11.1, 193, 15.7, 193, 16.7, 198.6, 13.6, 200.6, 10.8, 198.6]]
];
// dark base below the muscles, so that the gaps read as one body
const BODY_BASE = [0, 25, 5.4, 25, 6.4, 31, 10, 34, 17, 36.6, 24, 38.6, 28.8, 43, 30.6, 50, 31.4, 57, 32.8, 65, 32.6, 72, 34.6, 76, 37.4, 83.6, 39.4, 92, 40.6, 101, 38.4, 103, 36, 101.6, 33, 94, 29, 85, 26.6, 76.4, 24.6, 69, 23, 61, 22, 56, 21.2, 65, 18.6, 74, 17.8, 82, 18.2, 88, 21, 95.6, 23.2, 105, 24, 117, 22.8, 131, 20, 143, 19, 149, 20.2, 156, 21, 164, 19.2, 175, 16.4, 187, 16.4, 192, 19, 198, 13, 200, 10.6, 197, 10.8, 187, 9.4, 177, 6.9, 164, 7.8, 154, 8.2, 147, 6.2, 137, 4, 126, 1.6, 117, 0, 110.6];

/* Side atlas (facing right): pairs [distance along the bone, offset to the front]. '?' = drawn only when highlighted. */
const SIDE = {
  torso: [27, [-3, -3.4, 0, -5, 6, -3.9, 13, -5, 20, -6.6, 26, -5.4, 31, -2.6, 31, 1.4, 27.6, 3.4, 23.6, 6.4, 19.6, 7.1, 16, 5.9, 9, 5, 2, 5.2, -3, 4], [
    ['erectors', [-0.5, -4.4, 4, -3.9, 9, -3.9, 12, -4.2, 9, -2.6, 2, -2.2]],
    ['lats', [8, -2.7, 13, -4.6, 18, -6, 21, -5.2, 22.6, -1.4, 20, 0.3, 14, -0.4]],
    ['traps', [19.4, -6.3, 24, -5.9, 28, -4, 32, -2.2, 31, -0.4, 26.6, -1.6, 22.4, -3.8]],
    ['core', [1, 1.9, 5, 1.6, 10, 1.4, 13, 1.7, 13, 0.3, 9, -1.4, 3, -1.9, 0, -0.6]],
    ['core', [13.6, 2.6, 15.4, 3.2, 17.4, 0.9, 15, 0.2]], ['core', [16, 3.3, 17.6, 3.2, 19.6, 1, 17.8, 0.7]],
    ['core', [-1.6, 3.9, 1, 4.7, 5, 4.7, 5, 2.4, 1, 2.6]], ['core', [5.7, 4.7, 9, 4.7, 9, 2.2, 5.7, 2.4]],
    ['core', [9.7, 4.8, 12.6, 5.1, 12.6, 2.5, 9.7, 2.2]], ['core', [13.3, 5.2, 16, 5.7, 16, 3.8, 13.3, 2.8]],
    ['chest', [16.6, 5.6, 19.6, 6.8, 23.2, 6.1, 25.8, 3.2, 24.4, 0.8, 20.6, 1.4, 17.6, 3]]]],
  glute: [1, null, [['glutes', [-7.4, -3.2, -4.4, -5.6, 0, -6, 4, -4.4, 3.8, -2.2, -0.6, -1, -5.6, -1.6]]]],
  thigh: [20, [-1, 4.4, 4, 5.6, 10, 5.2, 16, 3.9, 20.6, 3, 21.4, 0, 20.6, -2.6, 16, -3.5, 10, -4.7, 3, -5.5, -1, -3.6], [
    ['?adductors', [2, 0.2, 9, -0.4, 15, -0.7, 9, -2.1, 3, -2]],
    ['hamstrings', [3, -2.6, 9, -2.6, 16, -2, 20.6, -2, 16, -3.3, 10, -4.4, 4.4, -5]],
    ['hamstrings', [3, -0.9, 9, -0.9, 16.4, -0.9, 19.6, -1.3, 14, -2, 8, -2.2, 3.4, -2.1]],
    ['quads', [2, 2.4, 9, 2.3, 16.6, 1.7, 18.8, 0.6, 15, -0.5, 8, -0.5, 2, 0]],
    ['quads', [0.6, 4, 5, 5.3, 11, 4.8, 17, 3.4, 18.6, 2.2, 15, 2.2, 8, 2.9, 2, 2.9]]]],
  shin: [20, [-1.4, 2.4, 4, 2.6, 10, 2.1, 17, 1.6, 21, 1.8, 21, -1.8, 16, -1.8, 11.4, -3.2, 6, -4.7, 2, -3.7, -1, -2.4], [
    ['', [1.6, 2.2, 8, 2.1, 16, 1.4, 12, 0.7, 5, 0.9]],
    ['calves', [8, 0.3, 14, 0.2, 18, -1.2, 13, -2.2, 11.4, -1]],
    ['calves', [0.6, -2.2, 5, -4.4, 9, -4, 12, -2.6, 10, -1, 5, -0.1, 1.4, 0]],
    ['', [-2.6, 2.4, -0.4, 3.2, 1.7, 2.6, 0.8, 1, -1.8, 1]]]],
  foot: [1, [-3.4, -2.2, -3.2, 0.8, -1.4, 2.2, 1.4, 2, 4, 1, 7.4, -0.2, 9.4, -1.2, 9, -2.5, 3, -2.5], [['', [-2.8, -1.4, -2.6, 0.6, 0.4, 1.4, 4, 0.4, 5.6, -1.4, 1, -1.8]], ['', [6, -0.2, 8.8, -1.2, 8.4, -1.9, 6.2, -1.6]]]],
  upper: [14, [-3, 0.6, -1.4, 3.4, 3, 3.6, 8, 3.2, 13, 2.3, 15, 1.6, 15, -1.8, 11, -2.8, 6, -3.6, 1, -3.5, -2, -2.4], [
    ['triceps', [3, -2.6, 6, -3.4, 10, -2.7, 14, -1.7, 11, -1.3, 6, -1.4]], ['triceps', [5.4, -1, 10, -0.9, 12.6, -0.7, 9, 0.2, 6, 0.1]],
    ['biceps', [4.4, 2.5, 7.6, 3.1, 11.4, 2.5, 13.8, 1.3, 11, 0.5, 6.4, 0.6]],
    ['rearDelts', [-2.4, -1, -0.4, -3.3, 3.4, -3, 6, -1.2, 2.4, -0.9]], ['frontDelts', [-2.4, 1.2, -0.4, 3.3, 3.6, 3.2, 6.2, 1.2, 2.4, 1]],
    ['sideDelts', [-3, 0.1, -1, 0.9, 3, 0.8, 6.8, 0, 3, -0.7, -1, -0.8]]]],
  fore: [13, [-1.4, 1.6, 2.6, 2.7, 7, 2, 12.6, 1.3, 12.6, -1.3, 8, -1.8, 3, -2.4, -1.4, -1.8], [
    ['forearms', [-0.6, 1.4, 3, 2.4, 7.4, 1.6, 11.6, 0.8, 7, 0.5, 2, 0.5]], ['forearms', [0.4, 0.2, 6, 0.2, 11.4, 0.2, 8, -0.7, 2, -0.8]], ['forearms', [-0.6, -1.5, 3, -2.1, 8, -1.5, 11.6, -0.9, 7, -0.9, 2, -1.1]]]],
  hand: [1, [-1.4, 1.4, 1, 1.9, 3.2, 1.3, 3.7, -0.4, 2.8, -1.8, 0.6, -1.9, -1.4, -1.3], [['', [-0.8, 1, 0.9, 1.4, 1.4, -1.3, -0.8, -0.9]], ['', [1.7, 1.4, 3, 1, 3.3, -0.4, 2.6, -1.4, 1.8, -1.4]]]],
  neck: [1, [-2, -3.4, 3, -2.7, 8, -3.4, 9, 1.6, 4, 2.2, -1, 3.6], [['neck', [-0.4, -1.6, 4, -1.4, 8, -2.2, 7, 0.2, 3, 1.4, -0.4, 2.8]]]],
  head: [1, [-5.4, 0.8, -6.6, 3, -6.2, 4.7, -4.7, 4.9, -3.7, 5.3, -2.7, 4.9, -1.7, 5.2, -1.1, 6.5, 0.8, 5.3, 1.8, 5, 4.4, 4.5, 6.4, 1.4, 6.3, -2, 4.2, -5, 0.8, -5.9, -2.6, -5, -4.8, -2.8], [
    ['', [-4.8, 0.9, -5.9, 3, -5.6, 4.2, -4.4, 4.3, -3.4, 4.7, -2.4, 4.3, -1.4, 4.7, -0.9, 5.7, 0.8, 4.7, 1.8, 4.4, 4.2, 3.9, 5.8, 1.2, 5.7, -1.9, 3.8, -4.5, 0.8, -5.3, -2.4, -4.4, -4.2, -2.4]],
    ['', [-1.7, -1.5, 0.6, -1.9, 1.3, -0.7, 0.2, 0.3, -1.6, -0.2]]]]
};

/* ---------- mannequin renderer ---------- */
const COL = { body: '#c4c4c4', base: '#4b4b4b', far: '#777777', farBase: '#363636', main: '#ffcc00', other: '#a88700', edge: '#1f1f1f', eq: '#6f6f6f', plate: '#4d4d4d' };
const VOL = '<defs><radialGradient id="vol" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient></defs>';
const f1 = n => Math.round(n * 10) / 10, f2 = n => Math.round(n * 100) / 100;
const ln = (a, b, w, c) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}"/>`;
const ci = (p, r, c) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${c}"/>`;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const unit = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
function smooth(p) {
  const q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]);
  const n = q.length, k = 1 / 6.5;
  let s = `M${q[0].map(f2).join(' ')}`;
  for (let i = 0; i < n; i++) {
    const a = q[(i + n - 1) % n], b = q[i], c = q[(i + 1) % n], d = q[(i + 2) % n];
    s += `C${[b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]].map(f2).join(' ')}`;
  }
  return s + 'Z';
}
// half outline that starts and ends on the centre line -> full symmetric outline
const whole = p => { const o = [...p]; for (let i = p.length - 4; i > 0; i -= 2) o.push(-p[i], p[i + 1]); return o; };
const mapPts = (p, fn) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(...fn(p[i], p[i + 1])); return o; };
const shaded = (d, c) => `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#vol)"/>`;
// two-bone IK; pick chooses the elbow / knee side, the end is pulled in when out of reach
function limb(from, to, l1, l2, pick) {
  const u = unit(from, to);
  let d = dist(from, to);
  if (d > l1 + l2) { to = add(from, u, l1 + l2); d = l1 + l2; }
  const x = (d * d + l1 * l1 - l2 * l2) / (2 * d || 1), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const c1 = [from[0] + u[0] * x + u[1] * y, from[1] + u[1] * x - u[0] * y];
  const c2 = [from[0] + u[0] * x - u[1] * y, from[1] + u[1] * x + u[0] * y];
  return [pick(c1, c2), to];
}
const BONES = { U: [[25, 45], [29.8, 75]], L: [[29.8, 75], [38.2, 101.5]], H: [[12.2, 104], [13.6, 148]], K: [[13.6, 148], [13.6, 190]] };
function drawPose(d, p, mus) {
  const col = k => mus.main.includes(k) ? COL.main : mus.other.includes(k) ? COL.other : null;
  const pts = [], joints = {}, e = d.e;
  const has = k => e.includes(k), get = k => e.find(x => x[0] === k);
  let back = '', body = '', top = '';
  for (const x of e) {
    if (x[0] === 'l') { back += ln([x[1], x[2]], [x[3], x[4]], x[5], COL.eq); pts.push([x[1], x[2]], [x[3], x[4]]); }
    if (x[0] === 'plate') { back += ci([x[1], x[2]], x[3], COL.plate) + ci([x[1], x[2]], 1.6, COL.eq); }
  }
  const db = (q, c) => ln(add(q, [-4, 0]), add(q, [4, 0]), 2, c) + ln(add(q, [-4.5, -2.2]), add(q, [-4.5, 2.2]), 3.4, c) + ln(add(q, [4.5, -2.2]), add(q, [4.5, 2.2]), 3.4, c);
  const plate = q => ci(q, 9, COL.plate) + `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="6.4" fill="none" stroke="${COL.eq}" stroke-width="1.2"/>`;

  if (d.v === 's') {
    const r = p.t * Math.PI / 180, u = [Math.sin(r), -Math.cos(r)], fr = [-u[1], u[0]];
    const bd = (p.bd || 0) * Math.PI / 180, hip = p.h;
    // point of the spine a units above the hip and the front direction there
    const spine = a => {
      if (!bd) return [add(hip, u, a), fr];
      const c = bd / 27, h0 = r - bd / 2, h1 = h0 + c * a;
      return [[hip[0] + (Math.cos(h0) - Math.cos(h1)) / c, hip[1] - (Math.sin(h1) - Math.sin(h0)) / c], [Math.cos(h1), Math.sin(h1)]];
    };
    const sh = spine(27)[0];
    const hr = (p.t + (p.bd || 0) / 2 + (p.hd || 0)) * Math.PI / 180, hu = [Math.sin(hr), -Math.cos(hr)], neck = add(sh, u, 3), head = add(neck, hu, 9);
    const frontOf = v => [v[1], -v[0]]; // front side of a limb pointing along v
    const part = (k, o, v, f, len, far) => {
      const [l0, base, list] = SIDE[k], s = len ? len / l0 : 1;
      const at = q => smooth(mapPts(q, k === 'torso' ? (a, b) => { const [c, n] = spine(a); return add(c, n, b); } : (a, b) => add(add(o, v, a * s), f, b)));
      return (base ? `<path d="${at(base)}" fill="${far ? COL.farBase : COL.base}" stroke="${COL.edge}" stroke-width="1.1"/>` : '')
        + list.map(([m, q]) => {
          const opt = m[0] === '?', c = col(opt ? m.slice(1) : m);
          return opt && (!c || far) ? '' : shaded(at(q), far ? COL.far : c || COL.body);
        }).join('');
    };
    const arm = a => {
      const to = p.A || add(sh, a);
      if (a.length > 2) return [add(sh, [a[2], a[3]]), to];
      const f = frontOf(unit(sh, to));
      return limb(sh, to, 14, 13, (c1, c2) => (c1[0] - c2[0]) * f[0] + (c1[1] - c2[1]) * f[1] < 0 ? c1 : c2);
    };
    const leg = l => {
      if (l.length > 2) return [[l[2], l[3]], [l[0], l[1]]];
      const f = frontOf(unit(hip, l));
      return limb(hip, l, 20, 20, (c1, c2) => (c1[0] - c2[0]) * f[0] + (c1[1] - c2[1]) * f[1] > 0 ? c1 : c2);
    };
    const [el, ha] = arm(p.a), [kn, an] = leg(p.l);
    const airToe = (k, a) => { const v = unit(k, a); return add(add(a, frontOf(v), 7), v, 2.5); };
    const toe = p.air ? airToe(kn, an) : add(an, p.toe || [8, 1.5]);
    joints.a = add(el, sh, -1); joints.l = kn;
    pts.push(head, add(head, [0, -7]), add(head, [-7, 0]), add(head, [7, 0]), ha, el, kn, an, add(toe, [1, 1]), hip, sh);
    const seg = (k, a, b, far) => { const v = unit(a, b); return part(k, a, v, frontOf(v), dist(a, b), far); };
    const drawLeg = (k, a, t, far) => {
      let v = unit(a, t), f = frontOf(v);
      return part('foot', a, v, f, 0, far) + seg('shin', k, a, far) + seg('thigh', hip, k, far);
    };
    const drawArm = (q, z, far) => { const v = unit(q, z); return part('hand', z, v, frontOf(v), 0, far) + seg('fore', q, z, far) + seg('upper', sh, q, far); };
    // equipment tied to the body
    if (has('back')) back += ln(add(add(hip, fr, -10), u, 0), add(add(sh, fr, -10), u, 5), 4, COL.eq);
    if (has('front')) back += ln(add(add(hip, fr, 10), u, 12), add(add(sh, fr, 10), u, -2), 4, COL.eq);
    if (has('seat')) back += ln(add(hip, [-9, 8]), add(hip, [11, 8]), 4, COL.eq);
    for (const k of ['cable', 'hcable']) if (get(k)) { const x = get(k), q = k === 'cable' ? ha : head; back += ln(q, [x[1], x[2]], 1.2, '#a8a8a8') + ci([x[1], x[2]], 2.4, COL.eq); pts.push([x[1], x[2]]); }
    for (const [k, w] of [['lever', 3], ['rod', 2.2]]) if (get(k)) { const x = get(k); back += ln(ha, [x[1], x[2]], w, COL.eq); pts.push([x[1], x[2]]); }
    if (has('bar')) { back += plate(ha); pts.push(add(ha, [0, -9]), add(ha, [9, 0]), add(ha, [-9, 0])); }
    if (has('hipbar')) back += plate(add(hip, fr, 7));
    if (has('backbar')) back += plate(add(add(sh, fr, -4), u, 2));
    if (has('frontbar')) back += plate(add(add(sh, fr, 6), u, 1));
    if (has('press')) { const n = unit([0, 0], [8, -8]); back += ln(add(an, [-6 + n[0] * 4, -10]), add(an, [10, 6]), 4, COL.eq); pts.push(add(an, [10, 6])); }
    if (has('wheel')) back += ci(ha, 7, COL.plate);

    if (p.m) { const [k2, a2] = leg(p.m); body += drawLeg(k2, a2, p.airM ? airToe(k2, a2) : add(a2, p.toeM ? p.toeM : a2[0] < k2[0] - 6 ? [1, 6] : [8, 1.5]), true); pts.push(a2, k2); joints.m = k2; }
    if (p.b) { const [e2, h2] = arm(p.b); body += drawArm(e2, h2, true); pts.push(h2); joints.b = add(e2, sh, -1); }
    const hv = unit(sh, head);
    body += part('neck', sh, hv, [-hv[1], hv[0]], 0) + part('head', head, hu, [-hu[1], hu[0]], 0);
    body += part('torso', hip, u, fr, 27) + drawLeg(kn, an, toe);
    // the glute sits between the torso and the thigh
    const tv = unit(kn, hip), gv = unit([0, 0], add(u, tv, .8));
    body += part('glute', hip, gv, [-gv[1], gv[0]], 0);
    body += drawArm(el, ha);
    if (has('db')) top += db(ha, '#9a9a9a');
    if (has('dbv')) top += `<g transform="rotate(90 ${f1(ha[0])} ${f1(ha[1])})">${db(ha, '#9a9a9a')}</g>`;
    if (has('grip')) top += ci(ha, 2.6, '#9a9a9a');
    if (has('roller')) top += ci(add(an, frontOf(unit(kn, an)), mus.main.includes('hamstrings') ? -5 : 5), 3.6, '#9a9a9a');
    if (has('kneepad')) top += ln(add(kn, [-6, -6]), add(kn, [4, -6]), 4.5, '#9a9a9a');
    if (has('shoulderpad')) top += ln(add(sh, [-5, -5]), add(sh, [9, -5]), 4, '#9a9a9a');
  } else {
    const lean = (p.lean || 0) * Math.PI / 180, u = [Math.sin(lean), -Math.cos(lean)], w = [Math.cos(lean), Math.sin(lean)];
    const hip = p.h, top0 = add(hip, u, p.T), up = p.up || 0, atlas = d.back ? BODY_BACK : BODY_FRONT, Q = 0.435;
    const headTop = p.hd == null ? add(top0, u, 18.5 + up * .2) : add(top0, u, 6);
    pts.push(headTop);
    const sides = [1, -1].map(s => {
      const sh = add(add(top0, w, 10.5 * s), [0, -up]), a = s > 0 ? p.a : (p.b || p.a), l = s > 0 ? p.l : (p.m || p.l);
      const ha0 = [sh[0] + a[0] * s, sh[1] + a[1]], hp = [hip[0] + 5.3 * s, hip[1]], an = [hip[0] + l[0] * s, l[1]];
      const [el, ha] = a.length > 2 ? [[sh[0] + a[2] * s, sh[1] + a[3]], ha0]
        : limb(sh, ha0, 14, 13, (c1, c2) => s * c1[0] + .4 * c1[1] > s * c2[0] + .4 * c2[1] ? c1 : c2);
      const kn = l.length > 2 ? [hip[0] + l[2] * s, l[3]] : mix(hp, an, .51);
      joints[s > 0 ? 'a' : 'b'] = [(el[0] - sh[0]) * s, el[1] - sh[1]]; joints[s > 0 ? 'l' : 'm'] = [(kn[0] - hip[0]) * s, kn[1]];
      pts.push(ha, el, kn, an, add(an, [2 * s, 4]));
      return { s, sh, el, ha, hp, kn, an };
    });
    const [R, L] = sides;
    const cable = (q, x, y) => { back += ln(q, [x, y], 1.2, '#a8a8a8') + ci([x, y], 2.4, COL.eq); pts.push([x, y]); };
    if (get('cable')) { const x = get('cable'); cable(R.ha, x[1], x[2]); cable(L.ha, 100 - x[1], x[2]); }
    if (get('xcable')) { const x = get('xcable'); cable(L.ha, x[1], x[2]); cable(R.ha, 100 - x[1], x[2]); }
    if (get('cable1')) { const x = get('cable1'); cable(R.ha, x[1], x[2]); }
    if (get('ccable')) { const x = get('ccable'); cable([50, R.ha[1]], x[1], x[2]); }
    if (get('lever')) { const x = get('lever'); back += ln(R.ha, [x[1], x[2]], 2.5, COL.eq) + ln(L.ha, [100 - x[1], x[2]], 2.5, COL.eq); }
    // the same atlas as the muscle map, moved bone by bone
    const place = (g, fn) => atlas.filter(x => x[0] === g).map(([, m, q]) => shaded(smooth(mapPts(g === 'C' ? whole(q) : q, fn)), col(m) || COL.body)).join('');
    const bone = (g, q, a, b) => {
      const [m0, m1] = BONES[g], dm = unit(m0, m1), L0 = dist(m0, m1), a1 = [a[0] * q.s, a[1]], b1 = [b[0] * q.s, b[1]], v = unit(a1, b1), k = dist(a1, b1) / L0;
      const wide = g === 'U' || g === 'L' ? .5 : Q;
      return place(g, (x, y) => {
        const r = [x - m0[0], y - m0[1]], al = (r[0] * dm[0] + r[1] * dm[1]), pr = -r[0] * dm[1] + r[1] * dm[0];
        const over = al > L0 ? L0 * k + (al - L0) * wide : al < 0 ? al * wide : al * k; // hands and shoulder caps keep their size
        return [(a1[0] + v[0] * over - v[1] * pr * wide) * q.s, a1[1] + v[1] * over + v[0] * pr * wide];
      });
    };
    const torso = s => (x, y) => add(add(hip, w, x * Q * s), u, y < 42 ? p.T + (42 - y) * Q + (y < 38 ? up * .6 : 0) : (104 - y) / 62 * p.T);
    const under = (a, b, w1, c) => ln(a, b, w1 + 1.6, COL.edge) + ln(a, b, w1, c);
    const armOf = q => under(q.sh, q.el, 4.6, COL.base) + under(q.el, q.ha, 3, COL.base) + bone('L', q, q.el, q.ha) + bone('U', q, q.sh, q.el);
    if (d.away) for (const q of sides) body += armOf(q);
    for (const q of sides) {
      body += under(q.hp, q.kn, 7, COL.base) + under(q.kn, q.an, 4, COL.base);
      const o = q.an; body += place('F', (x, y) => [o[0] + (x - 13.6) * Q * q.s, o[1] + (y - 192) * Q * .9]);
      body += bone('K', q, q.kn, q.an) + bone('H', q, q.hp, q.kn);
    }
    const drawHead = () => {
      const f = s => p.hd == null ? torso(s) : (x, y) => add(headTop, [x * Q * s, y * Q]);
      return (p.hd == null ? ln(top0, add(top0, u, 8), 5, COL.base) : ci(add(headTop, [0, 6]), 7.4, COL.edge)) + place('N', f(1)) + place('N', f(-1)) + place('C', f(1));
    };
    if (p.hd == null) body += drawHead();
    const base = [[21, 43], [21.5, 56], [18, 78], [18.6, 90], [21.5, 103], [12, 109], [0, 109]];
    const poly = [...base.map(q => torso(1)(...q)), ...base.slice(0, -1).reverse().map(q => torso(-1)(...q))];
    body += `<polygon points="${poly.map(q => q.map(f1).join()).join(' ')}" fill="${COL.base}" stroke="${COL.base}" stroke-width="1" stroke-linejoin="round"/>` + place('T', torso(1)) + place('T', torso(-1));
    if (p.hd != null) body += drawHead();
    if (!d.away) for (const q of sides) body += armOf(q);
    if (has('db')) for (const q of sides) top += db(q.ha, '#9a9a9a');
    if (has('db1')) { if (d.away) back += db(R.ha, '#9a9a9a'); else top += db(R.ha, '#9a9a9a'); }
    if (has('grip')) for (const q of sides) top += ln(add(q.ha, [0, -4]), add(q.ha, [0, 4]), 3, '#9a9a9a');
    if (has('ball')) top += ci(mix(R.ha, L.ha, .5), 6, '#9a9a9a');
    if (has('bar0')) {
      const y = R.ha[1], o = d.e.some(x => x[0] === 'ccable');
      const rod = ln([o ? 20 : 12, y], [o ? 80 : 88, y], 2.4, '#9a9a9a');
      if (o) back += rod; else top += rod; // the pulldown bar is in front of the head, seen from behind
      if (!o) for (const x of [14, 86]) top += ln([x, y - 7], [x, y + 7], 4.5, COL.eq);
      pts.push([12, y - 7], [88, y]);
    }
    if (has('kneeout')) for (const q of sides) top += ln(add(q.kn, [6 * q.s, -5]), add(q.kn, [6 * q.s, 6]), 3.5, '#9a9a9a');
    if (has('kneein')) for (const q of sides) top += ln(add(q.kn, [-5.5 * q.s, -5]), add(q.kn, [-5.5 * q.s, 6]), 2.5, '#9a9a9a');
  }
  return { svg: VOL + back + body + top, pts, joints };
}
const lerp = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : typeof a === 'number' ? a + (b - a) * k : a && typeof a === 'object'
  ? Object.fromEntries(Object.keys(a).map(x => [x, b[x] === undefined ? a[x] : lerp(a[x], b[x], k)])) : a;

// vector between two others: turns around the joint, so a straight arm or leg keeps its length
function turn(v, w, k) {
  const a = Math.atan2(v[1], v[0]), b = Math.atan2(w[1], w[0]), n = Math.hypot(...v) * (1 - k) + Math.hypot(...w) * k;
  const g = a + k * (((b - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
  return [Math.cos(g) * n, Math.sin(g) * n];
}
function between(d, k) {
  const [x, y] = d.p, p = lerp(x, y, k);
  for (const key of d.lin ? [] : ['a', 'b', 'l', 'm']) {
    const i = x[key], j = y[key], leg = key === 'l' || key === 'm';
    if (!i || !j || String(i) === String(j) || (d.v !== 's' && (leg || i.length > 2))) continue;
    const o = leg ? [x.h, y.h, p.h] : [[0, 0], [0, 0], [0, 0]], rel = (q, c) => [q[0] - c[0], q[1] - c[1]];
    if (i.length > 2) {
      const e = add(o[2], turn(rel(i.slice(2), o[0]), rel(j.slice(2), o[1]), k));
      p[key] = [...add(e, turn(rel(i, i.slice(2)), rel(j, j.slice(2)), k)), ...e];
    } else if (Math.min(dist(i, o[0]), dist(j, o[1])) > (leg ? 37 : 25)) p[key] = add(o[2], turn(rel(i, o[0]), rel(j, o[1]), k));
  }
  return p;
}
// pose between the two positions (k = 0..1); an elbow / knee given in only one of them is filled in for the other
function poseAt(name, k, phase = k / 2) {
  const d = EXERCISES[name][2], m = musclesFor(name);
  if (d.fn) return drawPose(d, d.fn(phase), m).svg;
  if (!d.ready) {
    for (const key of ['a', 'b', 'l', 'm']) {
      const [x, y] = d.p.map(p => p[key]);
      if (Array.isArray(x) && Array.isArray(y) && x.length !== y.length) {
        const i = x.length < y.length ? 0 : 1;
        d.p[i] = { ...d.p[i], [key]: [...d.p[i][key], ...drawPose(d, d.p[i], m).joints[key]] };
      }
    }
    d.ready = true;
  }
  return drawPose(d, between(d, k), m).svg;
}
const boxCache = {};
function figBox(name) {
  if (boxCache[name]) return boxCache[name];
  const [, , d] = EXERCISES[name], m = musclesFor(name);
  const pts = d.p.flatMap(p => drawPose(d, p, m).pts), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const size = Math.max(x1 - x0, y1 - y0) + 13;
  return (boxCache[name] = [(x0 + x1) / 2 - size / 2, (y0 + y1) / 2 - size / 2, size, size].map(f1).join(' '));
}
const thumbs = {};
const thumb = (key, svg) => thumbs[key] || (thumbs[key] = URL.createObjectURL(new Blob([svg()], { type: 'image/svg+xml' })));
function figSvg(name, attrs = '') {
  const d = EXERCISES[name][2];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${figBox(name)}" stroke-linecap="round" aria-hidden="true"${attrs}>${drawPose(d, d.p[0], musclesFor(name)).svg}</svg>`;
}
// small pictures are cached images, so long lists stay fast; the large one is inline and animated
function exFigure(name, cat, cls = '') {
  const known = EXERCISES[name];
  const map = () => bodyFigures(new Map(musclesFor(name, cat).main.map(k => [k, 1])));
  if (cls === 'big') return `<span class="ex-fig big${known ? '' : ' map'}">${known ? figSvg(name, ` data-fig="${name}"`) : map()}</span>`;
  return `<span class="ex-fig${known ? '' : ' map'}"><img src="${known ? thumb(name, () => figSvg(name)) : thumb('cat:' + cat, map)}" alt="" loading="lazy" decoding="async"></span>`;
}
// smooth movement between the two positions, only for the large illustration
function animateFigures(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.querySelectorAll('.ex-fig.big svg[data-fig]').forEach(svg => {
    const name = svg.dataset.fig, t0 = performance.now();
    const step = t => {
      if (!svg.isConnected) return;
      const k = (1 - Math.cos((t - t0) / 2600 * 2 * Math.PI)) / 2;
      svg.innerHTML = poseAt(name, k, (t - t0) / 1300 % 1);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* ---------- muscle map ---------- */
const BODY_PATHS = [BODY_FRONT, BODY_BACK].map(b => b.map(([g, m, p]) => [m, smooth(g === 'C' ? whole(p) : p), g === 'C']));
const BASE_PATH = smooth(whole(BODY_BASE));
// levels: Map muscle -> 0..1
function bodyFigures(levels) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 206" aria-hidden="true">${VOL}${BODY_PATHS.map((b, i) => {
    const shape = ([m, d]) => {
      const v = m ? levels.get(m) : 0;
      return `<g${m ? ` data-muscle="${m}"` : ''}>${shaded(d, v ? `rgb(${[110, 84, 0].map((c, j) => Math.round(c + ([255, 204, 0][j] - c) * v)).join()})` : '#7a7a7a')}</g>`;
    };
    const half = b.filter(x => !x[2]).map(shape).join('');
    return `<g transform="translate(${i ? 150 : 50} 1)"><path d="${BASE_PATH}" fill="#2c2c2c"/>${half}<g transform="scale(-1 1)">${half}</g>${b.filter(x => x[2]).map(shape).join('')}</g>`;
  }).join('')}</svg>`;
}

Object.assign(window, { EXERCISES, MUSCLES, musclesFor, exerciseCat, exFigure, animateFigures, bodyFigures, muscleSets, poseAt });
})();
