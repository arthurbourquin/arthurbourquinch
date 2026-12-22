# CIExy, XYZ, RGB

## Wikipedia

$
\begin{cases}
x = \dfrac{X}{X+Y+Z} \\[1.5em]
y = \dfrac{Y}{X+Y+Z} \\[1.5em]
z = \dfrac{Z}{X+Y+Z} = 1-x-y
\end{cases}
$
&emsp;&emsp;
$
\begin{cases}
X = \dfrac{Y}{y} x \\[1.5em]
Z = \dfrac{Y}{y} (1-x-y)
\end{cases}
$


<br>

## Ici

#### Formules Wikipedia adaptées :

$
\begin{bmatrix} x \\ y \end{bmatrix}
\;=\;
\dfrac{1}{X+Y+Z}
\begin{bmatrix} X \\ Y \end{bmatrix}
$
&emsp;&emsp; ; &emsp;&emsp;
$
f(p)
\;=\;
\dfrac{1}{Y}
\begin{bmatrix} X \\ Y \\ Z \end{bmatrix}
\;=\;
\begin{bmatrix}
\dfrac{x}{y} \\[1.5em]
1 \\[.5em]
\dfrac{1 - x - y}{y}
\end{bmatrix}
\quad\Rightarrow\quad
\begin{bmatrix} X \\ Y \\ Z \end{bmatrix}
\;=\;
Y f(\mathbf{p})
$

#### Aussi
(On le dit pas assez souvent) pour la primaire blanche on prend 
&emsp;$ W_Y = 1 $&emsp;, donc

$
\begin{bmatrix} W_X \\ W_Y \\ W_Z \end{bmatrix} =
f(w) =
\begin{bmatrix}
\dfrac{w_x}{w_y} \\[1.5em]
1 \\[.5em]
\dfrac{1 - w_x - w_y}{w_y}
\end{bmatrix}
$


<br>

#### Notation :

||||
|-|-|-|
| Scalaire | $ a $ |
| Point 2D dans l'espace CIExy | $ \mathbf{p} = (x, y) $ |
| Point 3D dans l'espace XYZ   | $ P = (X, Y, Z) $       |
| Matrice 3 x 3                | $ \mathbf{M} $          |

<br>

$ (a, b, \dots) = \begin{bmatrix} a \\ b \\ \dots \end{bmatrix} $


<br>

## 1. Trouver &ensp;$ \mathbf{r}, \mathbf{g}, \mathbf{b}, \mathbf{w} $&ensp; depuis &ensp;$ \mathbf{M} $&ensp; (facile)

Trouver les primaires
&emsp;$ \mathbf{r}, \mathbf{g}, \mathbf{b}$ et $ \mathbf{w} $&emsp;
depuis la matrice $ \mathbf{M} $&emsp;.

$
\begin{bmatrix} R_X \\ R_Y \\ R_Z \end{bmatrix} =
\begin{bmatrix}a&b&c\\d&e&f\\g&h&i\end{bmatrix}
\begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix} =
\begin{bmatrix} a \\ d \\ g \end{bmatrix}
$

$
\begin{bmatrix} G_X \\ G_Y \\ G_Z \end{bmatrix} =
\begin{bmatrix}a&b&c\\d&e&f\\g&h&i\end{bmatrix}
\begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix} =
\begin{bmatrix} b \\ e \\ h \end{bmatrix}
$

$
\begin{bmatrix} B_X \\ B_Y \\ B_Z \end{bmatrix} =
\begin{bmatrix}a&b&c\\d&e&f\\g&h&i\end{bmatrix}
\begin{bmatrix} 0 \\ 0 \\ 1 \end{bmatrix} =
\begin{bmatrix} c \\ f \\ i \end{bmatrix}
$

$
\begin{bmatrix} W_X \\ W_Y \\ W_Z \end{bmatrix} =
\begin{bmatrix}a&b&c\\d&e&f\\g&h&i\end{bmatrix}
\begin{bmatrix} 1 \\ 1 \\ 1 \end{bmatrix} =
\begin{bmatrix} a+b+c \\ d+e+f \\ g+h+i \end{bmatrix}
$

<br>

$
\mathbf{r} =
\begin{bmatrix}
\dfrac{a}{a+d+g} \\[1.5em]
\dfrac{d}{a+d+g}
\end{bmatrix}
$
&emsp;;&emsp;
$
\mathbf{g} =
\begin{bmatrix}
\dfrac{b}{b+e+h} \\[1.5em]
\dfrac{e}{b+e+h}
\end{bmatrix}
$
&emsp;;&emsp;
$
\mathbf{b} =
\begin{bmatrix}
\dfrac{c}{c+f+i} \\[1.5em]
\dfrac{f}{c+f+i}
\end{bmatrix}
$
&emsp;;&emsp;
$
\mathbf{w} =
\begin{bmatrix}
\dfrac{a+b+c}{a+b+\dots+i} \\[1.5em]
\dfrac{d+e+f}{a+b+\dots+i}
\end{bmatrix}
$


<br>


## 2. Trouver &ensp;$ \mathbf{M} $&ensp; depuis &ensp;$ \mathbf{r}, \mathbf{g}, \mathbf{b}, \mathbf{w} $&ensp; (pas facile)

Trouver la matrice &ensp;$ \mathbf{M} $&ensp; 
à partir des primaire 2D &ensp;$ \mathbf{r}, \mathbf{g}, \mathbf{b}, \mathbf{w} $&ensp; 
telle que :

$$
\begin{bmatrix} X \\ Y \\ Z \end{bmatrix} \;=\;
\mathbf{M} \begin{bmatrix} R \\ G \\ B \end{bmatrix}
$$


Avec &emsp;$ \mathbf{M} = \begin{bmatrix}a&b&c\\d&e&f\\g&h&i\end{bmatrix} $&emsp;

<br>

Pour la primaire rouge :

$
\begin{bmatrix} R_X \\ R_Y \\ R_Z \end{bmatrix} =
\mathbf{M} \begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix}
\quad\quad\Longrightarrow\quad\quad
\begin{bmatrix} R_X \\ R_Y \\ R_Z \end{bmatrix} =
\begin{bmatrix} a \\ d \\ g \end{bmatrix}
$

$
\begin{bmatrix} R_X \\ R_Y \\ R_Z \end{bmatrix} =
R_Y \; f(\mathbf{r})
\quad\quad\Longrightarrow\quad\quad
\begin{bmatrix} a \\ d \\ g \end{bmatrix} =
R_Y \; f(\mathbf{r})
\quad\quad\Longrightarrow\quad\quad
\dfrac{1}{R_Y}
\begin{bmatrix} a \\ d \\ g \end{bmatrix} =
f(\mathbf{r})
$

<br>

Et donc pour les trois primaires rouge, verte et bleue :

$
\dfrac{1}{R_Y}
\begin{bmatrix} a \\ d \\ g \end{bmatrix} =
f(\mathbf{r})
$
&emsp; ; &emsp;
$
\dfrac{1}{G_Y}
\begin{bmatrix} b \\ e \\ h \end{bmatrix} =
f(\mathbf{g})
$
&emsp; ; &emsp;
$
\dfrac{1}{B_Y}
\begin{bmatrix} c \\ f \\ i \end{bmatrix} =
f(\mathbf{b})
$

<br>

$
\begin{bmatrix}
a & b & c \\
d & e & f \\
g & h & i
\end{bmatrix} =
\begin{bmatrix}
| & | & | \\[.5em]
R_Y f(\mathbf{r})  & G_Y f(\mathbf{g}) & B_Y f(\mathbf{b}) \\[.5em]
| & | & |
\end{bmatrix} =
\begin{bmatrix}
| & | & | \\[.5em]
f(\mathbf{r})  & f(\mathbf{g}) & f(\mathbf{b}) \\[.5em]
| & | & |
\end{bmatrix}
\begin{bmatrix}
R_Y & 0 & 0 \\[.5em]
0 & G_Y & 0 \\[.5em]
0 & 0 & B_Y
\end{bmatrix}
$

<br>

On pose &emsp;$ \mathbf{M} = \mathbf{M_0} \cdot \mathbf{S} $

$
\mathbf{M_0} =
\begin{bmatrix}
| & | & | \\[.5em]
R_Y f(\mathbf{r})  & G_Y f(\mathbf{g}) & B_Y f(\mathbf{b}) \\[.5em]
| & | & |
\end{bmatrix}
$
&emsp; est directement donné par les primaires rouge, vert et bleue de l'espace CIExy.

$
\mathbf{S} =
\begin{bmatrix}
R_Y & 0 & 0 \\[.5em]
0 & G_Y & 0 \\[.5em]
0 & 0 & B_Y
\end{bmatrix}
$
&emsp; est inconnue à ce stade, mais on peut la déduire de la primaire blanche de l'espace CIExy.

<br>

$
\begin{bmatrix} W_X \\ W_Y \\ W_Z \end{bmatrix} =
\mathbf{M_0} \cdot \mathbf{S}
\begin{bmatrix} 1 \\ 1 \\ 1 \end{bmatrix}
\quad\quad\Longrightarrow\quad\quad
$

<br>

$
\begin{bmatrix} W_X \\ W_Y \\ W_Z \end{bmatrix} =
\begin{bmatrix}
| & | & | \\
R_Y f(\mathbf{r})  & G_Y f(\mathbf{g}) & B_Y f(\mathbf{b}) \\
| & | & |
\end{bmatrix}
\begin{bmatrix}
R_Y & 0 & 0 \\
0 & G_Y & 0 \\
0 & 0 & B_Y
\end{bmatrix}
\begin{bmatrix} 1 \\ 1 \\ 1 \end{bmatrix}
\quad\quad\Longrightarrow\quad\quad
$

<br>

$
\begin{bmatrix} W_X \\ W_Y \\ W_Z \end{bmatrix} =
\begin{bmatrix}
| & | & | \\
R_Y f(\mathbf{r})  & G_Y f(\mathbf{g}) & B_Y f(\mathbf{b}) \\
| & | & |
\end{bmatrix}
\begin{bmatrix} R_Y \\ G_Y \\ B_Y \end{bmatrix}
\quad\quad\Longrightarrow\quad\quad
$

<br>

$
\begin{bmatrix} R_Y \\ G_Y \\ B_Y \end{bmatrix} =
\begin{bmatrix}
| & | & | \\
R_Y f(\mathbf{r})  & G_Y f(\mathbf{g}) & B_Y f(\mathbf{b}) \\
| & | & |
\end{bmatrix}^{-1}
\begin{bmatrix} W_X \\ W_Y \\ W_Z \end{bmatrix}
$
