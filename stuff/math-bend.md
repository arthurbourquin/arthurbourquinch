# Bend

Bend a line according to an angle $\alpha$, a distance $d$ and a folding radius $r$.

$$
P' =
\begin{cases}
P
& P_y \leq d
& \text{before bending}
\\\\[1em]

C +
\begin{pmatrix}
P_x \\
r\sin \gamma \\
r\cos \gamma
\end{pmatrix}
& d < P_y < d+r\alpha
& \text{along folding circle}
\\\\[2em]

C + R
& P_y \geq d+r\alpha
& \text{straight line after bending}
\end{cases}
$$

Circle center &emsp;
$ C = (0, d, r) $

Angle along the folding circle &emsp;
$ \gamma = \frac{P_y-d}{r} $

Rotation around the X axis &emsp;

$ v = P-C $

$ R =
\begin{pmatrix}
v_x \\
v_y\cos\alpha-v_z\sin\alpha \\
v_y\sin\alpha+v_z\cos\alpha
\end{pmatrix}
$