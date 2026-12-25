set -e
T="loudnorm=I=-13.1:TP=-1.5:LRA=11"
J=$(ffmpeg -hide_banner -i mix.wav -af $T:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | grep "\"$1\"" | cut -d'"' -f4; }
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af "$T:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -ac 2 -c:a aac -b:a 192k -t 41 -movflags +faststart ../prezentare-aplicatie.mp4
F=../prezentare-aplicatie.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt:format=duration,size -of compact $F
ffmpeg -hide_banner -i $F -af ebur128=peak=true -vn -f null - 2>&1 | sed -n '/Summary/,$p' | grep -E "I:|Peak:"
