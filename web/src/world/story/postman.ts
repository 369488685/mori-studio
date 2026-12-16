// Saved output from one fictional, text-only request to gpt-6.3-astra.
import type { Outline } from './model'
export const postman: Outline = {
  scenes: [
    {
      title: '森林里的星星邮票',
      intro: '小小邮差的信封上还缺两颗星星邮票。快到森林里找找吧！',
      finish: '两颗星星贴好啦！叮叮咚咚，信封唱起了歌。接下来去哪儿呢？',
      place: 'forest',
      mode: 'find',
      weather: 'spark',
      prize: 'star',
      danger: null,
      friend: 'mushroom',
      target: 2,
      seconds: 30,
      effect: 'hearts',
      steps: [],
      choices: [
        {
          label: '去海边跳舞',
          to: 2,
        },
        {
          label: '去雪地找雪人',
          to: 3,
        },
      ],
    },
    {
      title: '海浪来鼓掌',
      intro: '小小邮差把信送给大海，跟着歌声跳起了舞。',
      finish: '哗啦，哗啦！大海送来了最响亮的掌声，小小邮差笑得弯了腰。',
      place: 'shore',
      mode: 'movie',
      weather: 'sunset',
      prize: 'shell',
      danger: null,
      friend: 'shell',
      target: 1,
      seconds: 12,
      effect: 'rainbow',
      steps: [
        {
          pose: 'dance',
          line: '左脚踩踩，右脚踏踏！',
          x: 35,
          y: 70,
          duration: 4,
        },
        {
          pose: 'spin',
          line: '跟着浪花转个圈！',
          x: 65,
          y: 68,
          duration: 4,
        },
        {
          pose: 'dance',
          line: '小贝壳，一起来跳舞呀！',
          x: 50,
          y: 72,
          duration: 4,
        },
      ],
      choices: [
        {
          label: '海边的故事结束啦',
          to: 0,
        },
      ],
    },
    {
      title: '雪人藏在哪儿',
      intro: '白茫茫的雪地里藏着一个雪人。快找到他，送上会唱歌的信吧！',
      finish: '雪人把信贴在耳边，开心地哼起了歌。瞧，他的胡萝卜鼻子也在打拍子呢！',
      place: 'snow',
      mode: 'find',
      weather: 'snow',
      prize: 'snowman',
      danger: null,
      friend: 'tree2',
      target: 1,
      seconds: 30,
      effect: 'hearts',
      steps: [],
      choices: [
        {
          label: '雪地的故事结束啦',
          to: 0,
        },
      ],
    },
  ],
}
