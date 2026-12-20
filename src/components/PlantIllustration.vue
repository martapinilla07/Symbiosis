<script setup>
import { useId } from 'vue'

const svgId = useId()
defineProps({
  species: { type: String, default: 'monstera' },
})
</script>

<template>
  <svg class="plant-svg" viewBox="0 0 200 250" role="img" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="svgId + '-stem'" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#8d9f63"/><stop offset="1" stop-color="#496d49"/></linearGradient>
      <linearGradient :id="svgId + '-leaf'" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#8daa67"/><stop offset="1" stop-color="var(--plant-color, #477b4f)"/></linearGradient>
      <linearGradient :id="svgId + '-pot'" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e7b77d"/><stop offset="1" stop-color="#bd8054"/></linearGradient>
    </defs>
    <g v-if="species === 'sunflower'">
      <path d="M100 217 C98 164 104 113 99 61" fill="none" :stroke="'url(#' + svgId + '-stem)'" stroke-width="8" stroke-linecap="round"/>
      <path class="plant-leaf" d="M98 150 C64 118 46 132 50 146 C59 168 84 167 99 158Z" :fill="'url(#' + svgId + '-leaf)'"/><path class="plant-leaf" d="M102 177 C129 145 151 152 149 166 C144 187 121 190 102 184Z" :fill="'url(#' + svgId + '-leaf)'"/>
      <g transform="translate(100 57)"><g fill="#e9ad43"><ellipse v-for="n in 12" :key="n" cx="0" cy="-22" rx="8" ry="17" :transform="`rotate(${(n - 1) * 30})`"/></g><circle r="15" fill="#704f31"/><circle r="9" fill="#85613b"/></g>
    </g>
    <g v-else-if="species === 'fern'">
      <path d="M100 218 C98 173 101 118 99 55" fill="none" :stroke="'url(#' + svgId + '-stem)'" stroke-width="5" stroke-linecap="round"/>
      <g v-for="side in [-1, 1]" :key="side">
        <path v-for="n in 7" :key="n" class="plant-leaf" :d="`M${100 + side * 2} ${207 - n * 21} Q${100 + side * 48} ${194 - n * 19} ${100 + side * 58} ${210 - n * 21} Q${100 + side * 36} ${218 - n * 20} ${100 + side * 2} ${207 - n * 21}Z`" :fill="'url(#' + svgId + '-leaf)'"/>
      </g>
      <path d="M100 208 C96 183 94 156 99 133" fill="none" stroke="#d7dfb4" stroke-width="1.5" opacity=".7"/>
    </g>
    <g v-else>
      <path d="M100 214 C98 170 100 118 100 57 M99 176 C79 157 66 137 57 115 M101 160 C121 139 133 119 141 98 M100 137 C83 119 77 101 75 84 M101 120 C114 103 119 87 121 71" fill="none" :stroke="'url(#' + svgId + '-stem)'" stroke-width="5" stroke-linecap="round"/>
      <path class="plant-leaf" d="M99 175 C74 179 52 163 50 137 C70 134 91 146 99 175Z" :fill="'url(#' + svgId + '-leaf)'"/><path class="plant-leaf" d="M101 159 C124 166 147 153 153 128 C132 122 109 134 101 159Z" :fill="'url(#' + svgId + '-leaf)'"/>
      <path class="plant-leaf" d="M100 135 C78 137 61 120 62 97 C82 95 98 110 100 135Z" :fill="'url(#' + svgId + '-leaf)'"/><path class="plant-leaf" d="M101 117 C121 123 140 109 143 88 C124 81 105 95 101 117Z" :fill="'url(#' + svgId + '-leaf)'"/>
      <path class="plant-leaf" d="M99 94 C81 94 68 78 72 59 C89 59 100 73 99 94Z" :fill="'url(#' + svgId + '-leaf)'"/><path class="plant-leaf" d="M101 84 C115 87 129 77 129 61 C114 56 102 67 101 84Z" :fill="'url(#' + svgId + '-leaf)'"/>
      <g fill="none" stroke="#d9e2b9" stroke-width="1.6" opacity=".72"><path d="M98 169 56 141M103 153 147 132M98 129 69 102M104 112 139 93M97 88 77 65M104 80 125 65"/></g>
    </g>
    <path d="M67 207 H133 L125 244 Q100 252 75 244Z" :fill="'url(#' + svgId + '-pot)'"/><path d="M64 203 Q100 197 136 203 L133 214 Q100 220 67 214Z" fill="#e5b982"/><path d="M77 229 Q100 234 124 229" fill="none" stroke="#a96e49" stroke-width="2" opacity=".45"/>
  </svg>
</template>
