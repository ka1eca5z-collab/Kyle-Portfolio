import io
import unittest
import numpy as np
from PIL import Image
from inference import prepare_image,read_labels,predict

class FakeModel:
    def predict(self,batch,verbose=0):
        assert batch.shape==(1,160,160,3)
        return np.array([[0.2,0.8]])

class InferenceTests(unittest.TestCase):
    def test_image(self):
        f=io.BytesIO();Image.new('RGB',(80,40),(125,220,30)).save(f,format='PNG')
        original,batch,brightness=prepare_image(f.getvalue())
        self.assertEqual(batch.shape,(1,160,160,3));self.assertEqual(original.size,(80,40))
        self.assertGreater(brightness,0)
    def test_labels_and_scores(self):
        labs=read_labels('["Tomato___healthy","Tomato___Late_blight"]')
        self.assertEqual(predict(FakeModel(),np.zeros((1,160,160,3)),labs)[0][0],labs[1])
    def test_reject(self):
        with self.assertRaises(ValueError):prepare_image(b'bad bytes')
        with self.assertRaises(ValueError):read_labels('["x","x"]')
if __name__=='__main__':unittest.main()
