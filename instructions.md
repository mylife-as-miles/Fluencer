The instructions forusing the submit-my-video endpoint
{
  "title": "string",
  "anchor_id": "string",
  "anchor_type": 1,
  "back_id": "string",
  "audioSrc": "string",
  "resolution": 1080,
  "web_bg_width": 0,
  "web_bg_height": 0,
  "web_people_width": 0,
  "web_people_height": 0,
  "web_people_x": 0,
  "web_people_y": 0,
  "isSkipRs": true,
  "isCaptionEnabled": true,
  "captionAlign": {
    "language": "string",
    "PrimaryColour": "rgba(247, 89, 171, 1)",
    "OutlineColour": "rica(0, 0, 0, 1)",
    "BorderStyle": 4,
    "BackColour": "rgba(146, 84, 222, 1)",
    "FontName": "AaFengKuangYuanShiRen",
    "Fontsize": 50,
    "subtitle_position": 0.3
  },
  "msg": "string"
}

# I'm to send only the string and boolean parameters to the backend. Others are already predefined
# isCaptionEnabled: I'm to send the captionAlign conditionally based on the state of isCaptionEnabled which will be represented by a toggle button.
# The user won't input a title. It will be generated dynamically on the frontend.
# anchor_id: it is the id of the generated avatar that will be used for the video generation.
# back_id: it shouldn't be here. Don't send it to the backend.
# audioSrc: it is the audio for your video that has been generated from your text and your cloned voice. There is a new endpoint for it but i can test with any audiourl
# isSkipRs: Lipsyncing functionality will be used here. It improves the quality of the video generation. If it is false, your video generation takes longer and the quality is better. If it is true, your video generation takes less time and the quality is wrong. Controlled by the lipsync toggle.
# captionAlign: I'll be sending the language to the backend from the supported languages dropdown. Default is en-US.
# msg: This is the text gotten from the script text area.