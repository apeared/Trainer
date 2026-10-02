# Standard exercise library

`exercises.json` + `images/` are installed into every coach's library (`training/library.py`,
`python manage.py install_exercise_library`). Coaches can replace the photo or add their own video.

Photos: [free-exercise-db](https://github.com/yuhonas/free-exercise-db), released into the public
domain under the Unlicense (resized). Persian names, categories, measures and running sessions are ours.
Rebuild the images/JSON only by editing both together; `image` is the file name in `images/`.

Illustrations: flat, drawn exercise poses from [RepDB](https://repdb.co) («Exercise data by RepDB
(repdb.co)», free tier). The terms forbid redistributing the dataset, so the files are not in the repo:
`install_exercise_library` downloads each one (`illustration` in `exercises.json` is the RepDB id) into
`media/library/illustrations/` and prefers it over the photo. Set `EXERCISE_ILLUSTRATIONS=false` to skip.
