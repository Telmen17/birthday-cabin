/**
 * The personal part. Everything else is the cabin.
 *
 * 1. Put the birthday video in the video folder and name it birthday.mp4
 *    or just drag the video file onto the page once the cabin is open.
 * 2. Fill in his name, your name, and the note.
 * 3. Double-click start.bat, then send him the address
 *    (or sit him down at this computer).
 *
 * Until a video is there, the VCR plays a short title card of this note,
 * so you can walk the whole cabin before the file is in place.
 */
window.CABIN = {
  friendName: "Enguun",
  age: 24,
  yourName: "Telmen",
  videoSrc: "video/birthday.mp4",

  // The card he sees before the cabin. Rewrite these in your voice.
  welcomeKicker: "A tape was left for you",
  welcomeLine: "The fire is going, and the door was left unlocked. Come in from the cold.",

  // The open letter on the table.
  // letterTitle is the first line. letterStamp is the wax seal.
  // Each string in letter is one handwritten line.
  // letterSign is the closing at the bottom.
  letterTitle: "Dear Enguun,",
  letterStamp: "24",
  letterSign: "From Telmen, your best buddy.",
  letter: [
    "Twenty-four looks good on you.",
    "Some people went a long way around the world to say it out loud.",
    "I put them on a tape, so you'd sit still and let it land.",
    "The fire is paid for. Stay as long as you want.",
  ],
};
