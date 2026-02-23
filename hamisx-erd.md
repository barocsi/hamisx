# hamisx-client

# Goal

This project is to produce a vercel/react app. The app is an one page app, fastest loads possible.
The app must be able to be deployed on AWS amplify. With cloudlfare in front of it (I will manage cloudflare).
The app will be deployed on AWS Amplify using amplify + gitlab CI/CD (not vercel)

# Operation

User loads the page. App immediately opens camera (permissions accept wait).
Camera full screen and shows the image unzoomed.
Image over image: 400% zoom on the top right corner in a circle (magnifier)
The user can tap wherever the image, the magnifier will zoom in on that location.
The user can see an X (hand-written randomly generated X component) that will be projected on the image.
The magnifying glass also shows where X will project (but magnified).
By default the X should take over 5% of the images width as it will be expected to be projected on an a4 paper or even larger who knows.

Control buttons on the bottom:
- X (regenerates the random X) (but also show the random seed number from 1000)
- Size: minus-plus (scales X icon that will be projected)
- Thick: up/down arrows (controls stroke thickness, default 1.5x)
- Randomness: up/down arrows (controls arc/bending of strokes and overall rotation; more = wilder, less = straighter)
- Contrast: up/down arrows (controls darkness of strokes; more contrast = darker/denser ink)
- save: takes the image and saves it to the mobile device.
- fullscreen button

# Technical notes
- it should work on desktop too with a webcam (?)
- X strokes use perpendicular gradient fill (darker center, lighter edges) for realistic ballpoint pen look
- Seeded PRNG (Mulberry32) ensures same seed always produces same base shape/color

# UX
2 sections:
Header: HAMIS-(X) (some generated X in a circle logo) (32px height max).
Mid-section: X-projector part (camera immediately opens)
