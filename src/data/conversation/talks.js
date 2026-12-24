// 場面ごとの進み（問いの並び・足した問い・話の分かれ道）を1つにまとめる。書き方は build-talk.js。
import talksJ1 from './talks-j1.js'
import talksJ2 from './talks-j2.js'

export const CONVERSATION_PLANS = Object.freeze({ ...talksJ1, ...talksJ2 })
