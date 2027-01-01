(function(){
const base=new URL('.',document.currentScript.src)
const library={
  "films": {
    "mmo": {
      "id": "mmo",
      "duration": 55,
      "title": "2D MMORPG",
      "tab": "intro",
      "chapters": [
        [
          0,
          "직업별 기술"
        ],
        [
          13,
          "필드 보스"
        ],
        [
          26,
          "파티와 거래"
        ],
        [
          31.5,
          "장비와 강화"
        ],
        [
          41,
          "마을과 사냥터"
        ],
        [
          49,
          "초가마을 400명"
        ]
      ],
      "group": "mmo",
      "src": "mmo-site/media/mmo-intro.mp4",
      "poster": "mmo-site/media/mmo-intro.jpg"
    },
    "projecth": {
      "id": "projecth",
      "duration": 99.733333,
      "title": "3D MMORPG · ProjectH",
      "tab": "projecth",
      "chapters": [
        [
          0,
          "성기사"
        ],
        [
          21.933,
          "궁수"
        ],
        [
          39.333,
          "마법사"
        ],
        [
          61.033,
          "검사"
        ],
        [
          80.733,
          "마을"
        ],
        [
          88.733,
          "시험의 탑"
        ]
      ],
      "group": "projecth",
      "src": "mmo-site/media/projecth/projecth-reel.mp4",
      "poster": "mmo-site/media/projecth/poster.webp"
    },
    "nox": {
      "id": "nox",
      "duration": 53.566016,
      "title": "NOX 호환 서버 · 대전",
      "tab": "mo",
      "group": "mo",
      "src": "mmo-site/media/mo-match.mp4",
      "poster": "mmo-site/media/mo-match.jpg"
    },
    "melee": {
      "id": "melee",
      "duration": 2.9,
      "title": "슈팅 서버 · 근접 공격",
      "tab": "shooter",
      "group": "mo",
      "src": "mmo-site/media/sh-melee.mp4",
      "poster": "mmo-site/media/sh-melee.jpg"
    },
    "grenade": {
      "id": "grenade",
      "duration": 3,
      "title": "슈팅 서버 · 수류탄",
      "tab": "shooter",
      "group": "mo",
      "src": "mmo-site/media/sh-grenade.mp4",
      "poster": "mmo-site/media/sh-grenade.jpg"
    },
    "ai": {
      "id": "ai",
      "duration": 12,
      "title": "AI 자동화 · 개발 파이프라인",
      "tab": "ai-overview",
      "group": "ai",
      "src": "home/media/automation.mp4",
      "poster": "home/media/automation.jpg"
    },
    "burrowbound": {
      "id": "burrowbound",
      "duration": 49,
      "title": "Burrow Bound",
      "tab": "indie",
      "group": "indie",
      "src": "mmo-site/media/burrowbound/burrow-story-60.mp4",
      "poster": "mmo-site/media/burrowbound/story-poster.webp"
    },
    "snow-derby": {
      "id": "snow-derby",
      "duration": 16,
      "title": "Snow Derby",
      "tab": "indie",
      "group": "indie",
      "src": "mmo-site/media/snow-derby-gameplay.mp4",
      "poster": "mmo-site/media/snow-derby-poster.webp"
    },
    "wintergame": {
      "id": "wintergame",
      "duration": 33.983333,
      "title": "겨울나기",
      "tab": "indie",
      "group": "indie",
      "src": "mmo-site/media/wintergame/wintergame.mp4",
      "poster": "mmo-site/media/wintergame/poster.webp"
    },
    "zoo-break": {
      "id": "zoo-break",
      "duration": 41.066667,
      "title": "동물원 대탈출",
      "tab": "indie",
      "group": "indie",
      "src": "mmo-site/media/zoo-break/zoo-break.mp4",
      "poster": "mmo-site/media/zoo-break/poster.webp"
    },
    "over-the-fence": {
      "id": "over-the-fence",
      "duration": 35,
      "title": "도치의 울타리",
      "tab": "indie",
      "group": "indie",
      "src": "mmo-site/media/over-the-fence/over-the-fence.mp4",
      "poster": "mmo-site/media/over-the-fence/poster.webp"
    },
    "fps": {
      "id": "fps",
      "title": "FPS · 네 가지 그림체",
      "duration": 16,
      "chapters": [
        [
          0,
          "실사풍"
        ],
        [
          4,
          "애니풍"
        ],
        [
          8,
          "장난감풍"
        ],
        [
          12,
          "만화풍"
        ]
      ],
      "group": "art",
      "tab": "fps",
      "src": "mmo-site/media/fps-rnd/fps.mp4",
      "poster": "mmo-site/media/fps-rnd/fps.webp"
    },
    "belt": {
      "id": "belt",
      "title": "벨트스크롤 · 시간대별 연출",
      "duration": 28.833333,
      "chapters": [
        [
          0,
          "노을"
        ],
        [
          7.4,
          "밤"
        ],
        [
          14.4,
          "새벽"
        ],
        [
          21.4,
          "낮"
        ]
      ],
      "group": "art",
      "tab": "belt",
      "src": "mmo-site/media/belt/belt.mp4",
      "poster": "mmo-site/media/belt/poster.webp"
    }
  },
  "cuts": {
    "mmo": [
      [
        "mmo",
        0,
        3.7,
        "직업별 기술"
      ],
      [
        "mmo",
        13,
        16.5,
        "필드 보스"
      ],
      [
        "mmo",
        28.5,
        37.5,
        "거래·장비·강화"
      ],
      [
        "mmo",
        49,
        54.95,
        "초가마을 400명"
      ]
    ],
    "projecth": [
      [
        "projecth",
        14.8,
        17.55,
        "성기사"
      ],
      [
        "projecth",
        33.05,
        35.85,
        "궁수"
      ],
      [
        "projecth",
        53.85,
        56.2,
        "마법사"
      ],
      [
        "projecth",
        70.6,
        73.14,
        "검사"
      ],
      [
        "projecth",
        81.5,
        84.35,
        "마을"
      ],
      [
        "projecth",
        89.62,
        93.5,
        "시험의 탑"
      ]
    ],
    "mo": [
      [
        "nox",
        12.08,
        15.54,
        "NOX 대전"
      ],
      [
        "melee",
        0.54,
        2.69,
        "근접 공격"
      ],
      [
        "grenade",
        0.28,
        2.87,
        "수류탄"
      ]
    ],
    "ai": [
      [
        "ai",
        1.1,
        9.3,
        "AI 자동화"
      ]
    ],
    "indie": [
      [
        "burrowbound",
        8.5,
        12.4
      ],
      [
        "snow-derby",
        6.9,
        10.65
      ],
      [
        "wintergame",
        12.5,
        16.25
      ],
      [
        "zoo-break",
        9.95,
        13.8
      ],
      [
        "over-the-fence",
        12.3,
        16.05
      ]
    ],
    "art": [
      [
        "fps",
        0.25,
        3.7,
        "FPS · 실사풍"
      ],
      [
        "fps",
        4.25,
        7.7,
        "FPS · 애니풍"
      ],
      [
        "fps",
        8.25,
        11.7,
        "FPS · 장난감풍"
      ],
      [
        "fps",
        12.25,
        15.7,
        "FPS · 만화풍"
      ],
      [
        "belt",
        1.1,
        4.55,
        "벨트스크롤 · 노을"
      ],
      [
        "belt",
        8.5,
        11.95,
        "벨트스크롤 · 밤"
      ],
      [
        "belt",
        15.5,
        18.95,
        "벨트스크롤 · 새벽"
      ],
      [
        "belt",
        22.5,
        25.95,
        "벨트스크롤 · 낮"
      ]
    ]
  }
}
for(const item of Object.values(library.films)){
  item.src=new URL(item.src,base).href
  item.poster=new URL(item.poster,base).href
}
window.portfolioFilms=library
})()
