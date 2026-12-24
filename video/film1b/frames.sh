# usage: bash frames.sh in.mp4 out.jpg t1 t2 ...
in=$1; out=$2; shift 2; args=(); f=""; l=""; lay=""; i=0
for t in "$@"; do args+=(-ss $t -i "$in"); f+="[$i:v]trim=end_frame=1,scale=360:640[s$i];"; l+="[s$i]"; lay+="$((i%4*360))_$((i/4*640))|"; i=$((i+1)); done
ffmpeg -v error -y "${args[@]}" -filter_complex "$f${l}xstack=inputs=$i:layout=${lay%|}:fill=white" -frames:v 1 "$out"
