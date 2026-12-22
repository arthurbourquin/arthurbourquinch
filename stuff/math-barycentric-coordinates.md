# Express point in triangle space

## Barycentric coordinated by dot product

Let triangle &ensp;$ \mathbf{T} $&ensp; of vertices &ensp;$ A, B, C $.

Let point &ensp;$ P $&ensp; in triangle*.

---

*If the point is not perfectly in the triangle, we use:

$
P
\quad=\quad
\text{proj} (P_0 \, , \, \vec{n})
\quad=\quad
P_0 - \dfrac{(P_0 - A) \cdot \vec{n}}{\vec{n} \cdot \vec{n}} \, \vec{n}
$

Where:&emsp;
$
\vec{u} = \overrightarrow{AB}
\quad;\quad
\vec{v} = \overrightarrow{AC}
\quad;\quad
\vec{n} = \vec{u} \times \vec{v}
$

---

$
P = A + \lambda \vec{u} + \delta \vec{v}
\quad\Rightarrow\quad
P - A = \lambda \vec{u} + \delta \vec{v}
\quad\Rightarrow\quad
\vec{w} = P - A
$

$
\begin{cases}
(P - A) \, \vec{u} =
    (\lambda \vec{u} + \delta \vec{v}) \, \vec{u}
    \\[.5em]
(P - A) \, \vec{v} =
    (\lambda \vec{u} + \delta \vec{v}) \, \vec{v}
\end{cases}
\quad\Rightarrow\quad
\begin{cases}
\vec{w} \, \vec{u} =
    \lambda \, \vec{u} \, \vec{u} +
    \delta  \, \vec{v} \, \vec{u}
    \\[.5em]
\vec{w} \, \vec{v} =
    \lambda \, \vec{u} \, \vec{v} +
    \delta  \, \vec{v} \, \vec{v}
\end{cases}
\quad\Rightarrow\quad
$

### Express equations in a matrice multiplication form

$
\mathbf{M} =
\begin{bmatrix}
    \vec{u} \vec{u} & \vec{v} \vec{u} \\
    \vec{u} \vec{v} & \vec{v} \vec{v}
\end{bmatrix} =
\begin{bmatrix}
    \vec{u} \vec{u} & \vec{u} \vec{v} \\
    \vec{u} \vec{v} & \vec{v} \vec{v}
\end{bmatrix} =
$
&emsp;;&emsp;
$
\mathbf{b} =
\begin{bmatrix}
\lambda \\ \delta
\end{bmatrix}
$
&emsp;;&emsp;
$
\mathbf{s} =
\begin{bmatrix}
\vec{w} \vec{u} \\
\vec{w} \vec{v}
\end{bmatrix}
$
&emsp;;&emsp;
$
\mathbf{s} = \mathbf{M} \mathbf{b}
$

### Applying Cramer rule

$$
\lambda =
\frac{
    \left| \begin{array}{ll}
    \vec{w} \vec{u} & \vec{u} \vec{v} \\
    \vec{w} \vec{v} & \vec{v} \vec{v} 
    \end{array} \right|
}{
    \det({\mathbf{M}})
}
\quad;\quad
\delta =
\frac{
    \left| \begin{array}{ll}
    \vec{u} \vec{u} & \vec{w} \vec{u} \\
    \vec{u} \vec{v} & \vec{w} \vec{v} 
    \end{array} \right|
}{
    \det({\mathbf{M}})
}
$$

---

$$
\lambda =
\frac{
    (\vec{w} \vec{u})(\vec{v} \vec{v}) - (\vec{w} \vec{v})(\vec{u} \vec{v})
}{
    (\vec{u} \vec{u})(\vec{v} \vec{v}) - (\vec{u} \vec{v})^2
}
\quad;\quad
\delta =
\frac{
    (\vec{u} \vec{u})(\vec{w} \vec{v}) - (\vec{u} \vec{v})(\vec{w} \vec{u})
}{
    (\vec{u} \vec{u})(\vec{v} \vec{v}) - (\vec{u} \vec{v})^2
}
$$


---

$$
P = \alpha A + \lambda B + \delta C
\quad;\quad
\alpha = 1 - \lambda - \delta
$$

$$
P \in \mathbf{T}
\;\Longleftrightarrow\;
\alpha \geq 0, \lambda \geq 0, \delta \geq 0
$$