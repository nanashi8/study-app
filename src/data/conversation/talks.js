// 場面ごとの進み（問いの並び・足した問い・話の分かれ道）を1つにまとめる。書き方は build-talk.js。
import talksJ1 from './talks-j1.js'
import talksJ2 from './talks-j2.js'
import talksJ3 from './talks-j3.js'
import talksJ4 from './talks-j4.js'
import talksJ5 from './talks-j5.js'
import talksJ6 from './talks-j6.js'
import talksS1 from './talks-s1.js'
import talksS2 from './talks-s2.js'
import talksS3 from './talks-s3.js'
import talksS4 from './talks-s4.js'
import talksS5 from './talks-s5.js'
import talksS6 from './talks-s6.js'
import talksS7 from './talks-s7.js'

export const CONVERSATION_PLANS = Object.freeze({ ...talksJ1, ...talksJ2, ...talksJ3, ...talksJ4, ...talksJ5, ...talksJ6, ...talksS1, ...talksS2, ...talksS3, ...talksS4, ...talksS5, ...talksS6, ...talksS7 })
