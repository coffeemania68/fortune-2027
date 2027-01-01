import onnxruntime as ort,numpy as np,cv2,sys
s=ort.InferenceSession('out/v3/models/seg.onnx');i0=s.get_inputs()[0];print(i0.name,i0.shape,[o.name for o in s.get_outputs()])
for i in sys.argv[1:]:
    im=cv2.imread(f'out/v3/photos/{i}.jpg');h,w=im.shape[:2]
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA)[:,:,::-1]/255.;x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('f')
    a=s.run(None,{i0.name:x})[-1].squeeze();a=a if 0<=a.min() and a.max()<=1 else 1/(1+np.exp(-a))
    a=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1);cv2.imwrite(f'out/v3/photos/{i}_a.png',(a*255).astype('u1'))
