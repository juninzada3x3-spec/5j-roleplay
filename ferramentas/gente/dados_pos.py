import numpy as np,os
def pos(g):
    f=f'/tmp/pos_{g}.npz'
    if not os.path.exists(f):
        import dados as d, atlas
        O,M=atlas.rasteriza(d.base[g][1]);np.savez(f,O=O,M=M)
    z=np.load(f);return z['O'],z['M']
