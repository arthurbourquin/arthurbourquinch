# Combining Normals Maps

Let &nbsp;$ a $ &nbsp; and &nbsp;$ b $ &nbsp; two standard normal 3D vectors.  

- $ a $&nbsp; is **low** frequency details  
- $ b $&nbsp; is **high** frequency details  

Ranges: &nbsp;$ x \in [-1,1] $&nbsp; ,
&nbsp;$ y \in [-1,1] $&nbsp;,
&nbsp;$ z \in [0,1]  $&nbsp;  
Length: &nbsp;$ \| a \| = \| b \| = 1  $&nbsp;

<hr>


### Reoriented Normal Map (RNM)

$ r = t \dfrac{t \cdot u}{t_z} - u $

$ t = a + (0,0,1) $
&emsp; ; &emsp;
$ u = b \circ (-1,-1,1) $

<hr>


### Intuitive way

Using Blender Geometry Nodes functions

$ r = \text{VectorRotate}(b, x', \theta)  $

$ x' = \text{Normalize}(-a_y, a_x, 0) $

$ \theta = \arccos (a \cdot (0,0,1)) $

$ \text{VectorRotate}(\text{vector}, \text{axis}, \text{angle}) $