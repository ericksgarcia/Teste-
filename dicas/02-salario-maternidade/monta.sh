N=$(python3 -c "import json;print(int(json.load(open('tempo.json'))['T']*30))"); for i in 0 1 2 3; do node rend.js v $((N*i/4)) $((N*(i+1)/4)) p$i.mp4 & done; wait
for i in 0 1 2 3; do echo "file p$i.mp4"; done > l.txt
ffmpeg -v error -y -f concat -i l.txt -i mix.wav -c:v libx264 -preset medium -crf 21 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.2:LRA=9" -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest final.mp4; echo PRONTO
