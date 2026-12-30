#!/usr/bin/env python3
"""Cut players out of foto/*.jpg -> foto/maske/*.png :  python3 gercek/maske.py <isnet-general-use.onnx> <slug/photo> ...
Model: github.com/danielgatis/rembg/releases (v0.0.0). Needs onnxruntime + opencv."""
import cv2,numpy as np,onnxruntime as ort,sys,os
s=ort.InferenceSession(sys.argv[1]); os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../videolar')
for x in sys.argv[2:]:
    v,n=x.split('/'); im=cv2.imread(f'{v}/foto/{n}.jpg'); h,w=im.shape[:2]; t=cv2.resize(im,(1024,1024))[:,:,::-1].astype(np.float32)/im.max()-.5
    p=s.run(None,{s.get_inputs()[0].name:t.transpose(2,0,1)[None]})[0][0,0]; p=(p-p.min())/(p.max()-p.min())
    os.makedirs(f'{v}/foto/maske',exist_ok=True); cv2.imwrite(f'{v}/foto/maske/{n}.png',(cv2.resize(np.clip((p-.12)/.7,0,1),(w,h))*255).astype(np.uint8))
    if x=='istanbul/sut':                     # the model misses the back leg: red kit and skin against the dark sky
        d=im[...,2].astype(np.float32)-im[...,0]; a=cv2.morphologyEx(np.clip((d-14)/22,0,1),cv2.MORPH_CLOSE,np.ones((9,9))); z=np.zeros((h,w),np.float32); z[:int(.42*h),int(.05*w):int(.62*w)]=1
        a=cv2.GaussianBlur(cv2.morphologyEx(a*z,cv2.MORPH_OPEN,np.ones((9,9))),(0,0),1.2); m=cv2.imread(f'{v}/foto/maske/{n}.png',0); cv2.imwrite(f'{v}/foto/maske/{n}.png',np.maximum(m,(a*255).astype(np.uint8)))
    if x=='rovesata/forma':                   # the model leaves a hole in the middle stripe: fill every hole inside the shirt
        p=f'{v}/foto/maske/{n}.png'; m=cv2.imread(p,0); s=cv2.morphologyEx((m>90).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25))); c,_=cv2.findContours(s,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
        z=np.zeros_like(m); cv2.drawContours(z,[max(c,key=cv2.contourArea)],-1,255,-1); z=cv2.erode(z,np.ones((13,13))); cv2.imwrite(p,np.maximum(m,z))
