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
    "Happy Birthday to you bro.",
    "I can't believe we are in our 20s, almost to the point of reaching 1/4th of our lives.",
    "Thanks for being my friend and being a part of my childhood bro.",
    "We still have crazy adventures and dad lore and unc stories to make up ahead.",
    "I made a video for you, put the cassette in the tv and watch it.",
    "Cheers mate!",
  ],
};
