import Default from './Default/Default';

const PopUpArea = ({ id, commonAudioProps }) => {
    const { index } = commonAudioProps;

    return (
        <div id={`lbb-dialog-audio-${id}-${index}`} className="lbb-dialog-audio">
            <Default {...commonAudioProps} />
        </div>
    );
};
export default PopUpArea;
