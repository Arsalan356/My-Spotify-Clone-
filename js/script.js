console.log('Lets write JavaScript')

let currentSong = new Audio()
let songs
let currfolder
function secondsToMinutesSeconds (seconds) {
  let mins = Math.floor(seconds / 60)
  let secs = Math.floor(seconds % 60)

  mins = mins.toString().padStart(2, '0')
  secs = secs.toString().padStart(2, '0')

  return `${mins}:${secs}`
}

async function getSongs (folder) {
  currfolder = folder
  // ✅ Fetch info.json directly (works on Netlify)
  let a = await fetch(`/songs/${folder}/info.json`)
  let response = await a.json()  // ✅ Parse JSON directly
  
  songs = response.songs  // ✅ Get songs array from JSON
  
  // Show all the songs in the playlist
  let songUL = document.querySelector('.songList').getElementsByTagName('ul')[0]
  songUL.innerHTML = ''
  for (const song of songs) {
    songUL.innerHTML =
      songUL.innerHTML +
      `<li><img class="invert" src="img/music.svg" alt="">
        <div class="info">
          <div class="">${song.replaceAll('%20', ' ')}</div>
          <div class="">Harry</div>    
        </div>
        <div class="playnow">
          <span>Play Now</span>
          <img class="invert" src="img/play.svg" alt="">        
        </div> </li>`
  }
  
  // Attach an event listener to each song
  Array.from(
    document.querySelector('.songList').getElementsByTagName('li')
  ).forEach(e => {
    e.addEventListener('click', element => {
      playMusic(e.querySelector('div').firstElementChild.innerHTML)
    })
  })
  
  return songs
}

const playMusic = (track, pause = false) => {
  // let audio = new Audio("/songs/"+track)
  console.log("track ",track)
  currentSong.src = `songs/${currfolder}/` + track
  if (!pause) {
    currentSong.play()
    play.src = 'img/pause.svg'
  }

  document.querySelector('.songinfo').innerHTML = decodeURI(track)
  document.querySelector('.songtime').innerHTML = '00:00 / 00:00'
}

async function displayAlbums () {
  // ✅ Hardcode folder list (can't fetch directory on Netlify)
  const folders = ['ncs', 'cat', 'gaming', 'imagine', 'linkin', 'mix', 'sleep']
  let CardContainer = document.querySelector('.cardContainer')
  
  for (const folder of folders) {
    // ✅ Fetch info.json from each folder
    let a = await fetch(`/songs/${folder}/info.json`)
    let response = await a.json()  // ✅ Parse JSON directly
    
    CardContainer.innerHTML =
      CardContainer.innerHTML +
      `<div data-folder="${folder}" class="card">
        <div class="play">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="none" stroke-linejoin="round">
            <circle cx="12" cy="12" r="12" fill="#1DB954" />
            <path fill="black" stroke="black" stroke-width="1" transform="translate(12,12) scale(0.60) translate(-12,-12)" d="M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z" />
          </svg>
        </div>
        <img src="/songs/${folder}/cover.jpg" alt="Cover Image">
        <h2>${response.title}</h2>
        <p>${response.description}</p>
      </div>`
  }
  
  // Load the playlist whenever card is clicked
  Array.from(document.getElementsByClassName('card')).forEach(e => {
    e.addEventListener('click', async items => {
      songs = await getSongs(items.currentTarget.dataset.folder)  // ✅ Just pass folder name
      playMusic(songs[0])
    })
  })
}


async function main () {
  //Get the list of all the songs
  await getSongs('ncs')  // ✅ Just folder name
  playMusic(songs[0], true)

  // Display all the  Albums on the page
  displayAlbums()
  // Attach an event listener to each play , next and previous
  play.addEventListener('click', () => {
    if (currentSong.paused) {
      currentSong.play()
      play.src = 'img/pause.svg'
    } else {
      currentSong.pause()
      play.src = 'img/play.svg'
    }
  })

  // Listen for timeupdate event
  currentSong.addEventListener('timeupdate', () => {
    document.querySelector('.songtime').innerHTML = `${secondsToMinutesSeconds(
      currentSong.currentTime
    )} / ${secondsToMinutesSeconds(currentSong.duration)}`

    document.querySelector('.circle').style.left =
      (currentSong.currentTime / currentSong.duration) * 100 + '%'
  })

  //  Add an event listener to seekbar
  document.querySelector('.seekbar').addEventListener('click', e => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100
    document.querySelector('.circle').style.left = percent + '%'
    currentSong.currentTime = (currentSong.duration * percent) / 100
  })

  // Add an event listerner for hamburger
  document.querySelector('.hamburger').addEventListener('click', e => {
    document.querySelector('.left').style.left = '0'
  })
  // Add an event listener for close button
  document.querySelector('.close').addEventListener('click', e => {
    document.querySelector('.left').style.left = '-120%'
  })

  // Add an event listener to previous and next
  previous.addEventListener('click', () => {
    let index = songs.indexOf(currentSong.src.split('/').slice(-1)[0].replaceAll('%20'," "))
    if (index > 0) {
      playMusic(songs[index - 1])
    }
  })
  next.addEventListener('click', () => {
    let index = songs.indexOf(currentSong.src.split('/').slice(-1)[0].replaceAll('%20'," "))

    if (index + 1 < songs.length) {
      playMusic(songs[index + 1])
    }
  })

  // Add an event listener to volume
  document
    .querySelector('.range')
    .getElementsByTagName('input')[0]
    .addEventListener('change', e => {
      currentSong.volume = parseInt(e.target.value) / 100
      if (currentSong.volume> 0){
        document.querySelector('.volume>img').src = document.querySelector('.volume>img').src.replace('mute.svg', 'volume.svg')
      }
      
    })

  // Add event listener to mute the track
  document.querySelector('.volume>img').addEventListener('click', e => {
    if (e.target.src.includes('volume.svg')) {
      e.target.src = e.target.src.replace('volume.svg', 'mute.svg')
      
      document.querySelector('.range').getElementsByTagName('input')[0].value = 0
      currentSong.volume = parseInt(0) / 100
    } else {
      e.target.src = e.target.src.replace('mute.svg', 'volume.svg')
      document.querySelector('.range').getElementsByTagName('input')[0].value = 10
      currentSong.volume = parseInt(10) / 100
    }
  })
}
main()
